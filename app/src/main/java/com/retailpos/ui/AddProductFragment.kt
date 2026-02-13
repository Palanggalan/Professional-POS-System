package com.retailpos.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.navigation.fragment.findNavController
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import com.retailpos.POSApplication
import com.retailpos.R
import com.retailpos.data.Product
import com.retailpos.databinding.FragmentAddProductBinding
import kotlinx.coroutines.launch

class AddProductFragment : Fragment() {

    private var _binding: FragmentAddProductBinding? = null
    private val binding get() = _binding!!

    // Register the scan callback
    private val barcodeLauncher = registerForActivityResult(ScanContract()) { result ->
        if (result.contents == null) {
            Toast.makeText(requireContext(), "Cancelled", Toast.LENGTH_LONG).show()
        } else {
            binding.barcodeEditText.setText(result.contents)
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentAddProductBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.scanButton.setOnClickListener {
            val options = ScanOptions()
            options.setDesiredBarcodeFormats(ScanOptions.PRODUCT_CODE_TYPES)
            options.setPrompt("Scan a barcode")
            options.setCameraId(0) // Use a specific camera of the device
            options.setBeepEnabled(true)
            options.setBarcodeImageEnabled(true)
            barcodeLauncher.launch(options)
        }

        binding.saveButton.setOnClickListener {
            saveProduct()
        }
    }

    private fun saveProduct() {
        val barcode = binding.barcodeEditText.text.toString()
        val name = binding.nameEditText.text.toString()
        val priceStr = binding.priceEditText.text.toString()
        val qtyStr = binding.quantityEditText.text.toString()

        if (barcode.isBlank() || name.isBlank() || priceStr.isBlank() || qtyStr.isBlank()) {
            Toast.makeText(requireContext(), "Please fill all fields", Toast.LENGTH_SHORT).show()
            return
        }

        val price = priceStr.toDoubleOrNull()
        val qty = qtyStr.toIntOrNull()

        if (price == null || qty == null) {
            Toast.makeText(requireContext(), "Invalid price or quantity", Toast.LENGTH_SHORT).show()
            return
        }

        lifecycleScope.launch {
            val db = (requireActivity().application as POSApplication).database
            val existing = db.productDao().getProductByBarcode(barcode)
            if (existing != null) {
                // Confirm overwrite? For now, we just overwrite/update
                Toast.makeText(requireContext(), "Updating existing product", Toast.LENGTH_SHORT).show()
            }

            val product = Product(barcode, name, price, qty)
            db.productDao().insertProduct(product)
            
            Toast.makeText(requireContext(), "Product Saved", Toast.LENGTH_SHORT).show()
            findNavController().popBackStack()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
