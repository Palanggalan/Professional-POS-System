package com.retailpos.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import com.retailpos.POSApplication
import com.retailpos.R
import com.retailpos.data.Product
import com.retailpos.data.Transaction
import com.retailpos.databinding.FragmentPosBinding
import kotlinx.coroutines.launch
import java.util.Date

class PosFragment : Fragment() {

    private var _binding: FragmentPosBinding? = null
    private val binding get() = _binding!!
    private lateinit var adapter: CartAdapter
    private val cartItems = ArrayList<CartItem>()

    private val barcodeLauncher = registerForActivityResult(ScanContract()) { result ->
        if (result.contents != null) {
            addToCart(result.contents)
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentPosBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        adapter = CartAdapter(
            onRemoveClick = { item -> removeItem(item) },
            onItemClick = { item -> showQuantityDialog(item) }
        )

        binding.cartRecyclerView.layoutManager = LinearLayoutManager(requireContext())
        binding.cartRecyclerView.adapter = adapter

        binding.scanButton.setOnClickListener {
            val options = ScanOptions()
            options.setDesiredBarcodeFormats(ScanOptions.PRODUCT_CODE_TYPES)
            options.setPrompt("Scan item to add to cart")
            options.setBeepEnabled(true)
            barcodeLauncher.launch(options)
        }

        binding.manualEntryButton.setOnClickListener {
            showManualEntryDialog()
        }

        binding.checkoutButton.setOnClickListener {
            if (cartItems.isEmpty()) {
                Toast.makeText(requireContext(), "Cart is empty", Toast.LENGTH_SHORT).show()
            } else {
                showPaymentDialog()
            }
        }
        
        updateTotal()
    }

    private fun addToCart(barcode: String) {
        lifecycleScope.launch {
            val db = (requireActivity().application as POSApplication).database
            val product = db.productDao().getProductByBarcode(barcode)

            if (product != null) {
                if (product.quantity <= 0) {
                    Toast.makeText(requireContext(), getString(R.string.insufficient_stock), Toast.LENGTH_LONG).show()
                    return@launch
                }
                
                // Check if already in cart
                val existingItem = cartItems.find { it.product.barcode == barcode }
                if (existingItem != null) {
                    if (existingItem.quantity + 1 > product.quantity) {
                         Toast.makeText(requireContext(), getString(R.string.insufficient_stock), Toast.LENGTH_SHORT).show()
                    } else {
                        existingItem.quantity++
                        adapter.notifyDataSetChanged()
                        updateTotal()
                        Toast.makeText(requireContext(), "Added ${product.name}", Toast.LENGTH_SHORT).show()
                    }
                } else {
                    cartItems.add(CartItem(product, 1))
                    adapter.submitList(cartItems)
                    updateTotal()
                }
            } else {
                Toast.makeText(requireContext(), "Product not found", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun removeItem(item: CartItem) {
        cartItems.remove(item)
        adapter.submitList(cartItems)
        updateTotal()
    }

    private fun showManualEntryDialog() {
        val input = EditText(requireContext())
        input.inputType = android.text.InputType.TYPE_CLASS_NUMBER
        input.hint = "Enter Barcode"

        AlertDialog.Builder(requireContext())
            .setTitle("Manual Entry")
            .setView(input)
            .setPositiveButton("Add") { _, _ ->
                val barcode = input.text.toString()
                if (barcode.isNotBlank()) {
                    addToCart(barcode)
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun showQuantityDialog(item: CartItem) {
        val input = EditText(requireContext())
        input.inputType = android.text.InputType.TYPE_CLASS_NUMBER
        input.setText(item.quantity.toString())

        AlertDialog.Builder(requireContext())
            .setTitle("Adjust Quantity")
            .setView(input)
            .setPositiveButton("OK") { _, _ ->
                val newQty = input.text.toString().toIntOrNull()
                if (newQty != null && newQty > 0) {
                    if (newQty > item.product.quantity) {
                         Toast.makeText(requireContext(), getString(R.string.insufficient_stock), Toast.LENGTH_SHORT).show()
                    } else {
                        item.quantity = newQty
                        adapter.notifyDataSetChanged()
                        updateTotal()
                    }
                } else if (newQty == 0) {
                    removeItem(item)
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun updateTotal() {
        val total = cartItems.sumOf { it.subtotal }
        binding.totalTextView.text = String.format("$%.2f", total)
    }

    private fun showPaymentDialog() {
        val total = cartItems.sumOf { it.subtotal }
        val input = EditText(requireContext())
        input.inputType = android.text.InputType.TYPE_CLASS_NUMBER or android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL
        input.hint = "Enter Amount"

        AlertDialog.Builder(requireContext())
            .setTitle("Payment")
            .setMessage("Total: $${String.format("%.2f", total)}")
            .setView(input)
            .setPositiveButton("Pay") { _, _ ->
                val payment = input.text.toString().toDoubleOrNull()
                if (payment != null && payment >= total) {
                    val change = payment - total
                    completeTransaction(change)
                } else {
                    Toast.makeText(requireContext(), "Insufficient Payment", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun completeTransaction(change: Double) {
        lifecycleScope.launch {
            val db = (requireActivity().application as POSApplication).database
            val total = cartItems.sumOf { it.subtotal }
            
            // Deduct stock
            cartItems.forEach { item ->
                db.productDao().decreaseStock(item.product.barcode, item.quantity)
            }
            
            // Save transaction
            try {
                // Should use Gson/Moshi for Json, but for simplicity:
                val itemsSummary = cartItems.joinToString("; ") { "${it.product.name} x${it.quantity}" }
                val transaction = Transaction(
                    timestamp = System.currentTimeMillis(),
                    totalAmount = total,
                    itemsJson = itemsSummary
                )
                db.transactionDao().insertTransaction(transaction)
                
                AlertDialog.Builder(requireContext())
                    .setTitle("Transaction Complete")
                    .setMessage("Change: $${String.format("%.2f", change)}")
                    .setPositiveButton("OK") { _, _ ->
                        cartItems.clear()
                        adapter.submitList(cartItems)
                        updateTotal()
                        findNavController().popBackStack()
                    }
                    .setCancelable(false)
                    .show()
                    
            } catch (e: Exception) {
                Toast.makeText(requireContext(), "Error saving transaction: ${e.message}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
