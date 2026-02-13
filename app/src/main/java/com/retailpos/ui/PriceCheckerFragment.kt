package com.retailpos.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import com.retailpos.POSApplication
import com.retailpos.databinding.FragmentPriceCheckerBinding
import kotlinx.coroutines.launch

class PriceCheckerFragment : Fragment() {

    private var _binding: FragmentPriceCheckerBinding? = null
    private val binding get() = _binding!!

    private val barcodeLauncher = registerForActivityResult(ScanContract()) { result ->
        if (result.contents != null) {
            checkPrice(result.contents)
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentPriceCheckerBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.scanButton.setOnClickListener {
            val options = ScanOptions()
            options.setDesiredBarcodeFormats(ScanOptions.PRODUCT_CODE_TYPES)
            options.setPrompt("Scan item to check price")
            options.setBeepEnabled(true)
            barcodeLauncher.launch(options)
        }
    }

    private fun checkPrice(barcode: String) {
        lifecycleScope.launch {
            val db = (requireActivity().application as POSApplication).database
            val product = db.productDao().getProductByBarcode(barcode)
            
            if (product != null) {
                binding.resultCard.visibility = View.VISIBLE
                binding.productNameTextView.text = product.name
                binding.productPriceTextView.text = String.format("$%.2f", product.price)
                binding.productStockTextView.text = "In Stock: ${product.quantity}"
            } else {
                binding.resultCard.visibility = View.INVISIBLE
                Toast.makeText(requireContext(), "Product not found!", Toast.LENGTH_SHORT).show()
                // Optionally show a dialog or another text view saying not found
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
