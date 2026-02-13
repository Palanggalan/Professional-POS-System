package com.retailpos.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.navigation.fragment.findNavController
import androidx.recyclerview.widget.LinearLayoutManager
import com.retailpos.POSApplication
import com.retailpos.R
import com.retailpos.databinding.FragmentProductsBinding
import kotlinx.coroutines.launch

class ProductsFragment : Fragment() {

    private var _binding: FragmentProductsBinding? = null
    private val binding get() = _binding!!
    private lateinit var adapter: ProductAdapter

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProductsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        adapter = ProductAdapter { product ->
            showDeleteConfirmation(product)
        }
        
        binding.productsRecyclerView.layoutManager = LinearLayoutManager(requireContext())
        binding.productsRecyclerView.adapter = adapter

        binding.addProductFab.setOnClickListener {
            findNavController().navigate(R.id.action_productsFragment_to_addProductFragment)
        }

        loadProducts()
    }

    private fun loadProducts() {
        lifecycleScope.launch {
            val db = (requireActivity().application as POSApplication).database
            db.productDao().getAllProducts().collect { products ->
                binding.progressBar.visibility = View.GONE
                adapter.submitList(products)
            }
        }
    }

    private fun showDeleteConfirmation(product: com.retailpos.data.Product) {
        AlertDialog.Builder(requireContext())
            .setTitle("Delete Product")
            .setMessage("Are you sure you want to delete ${product.name}?")
            .setPositiveButton("Delete") { _, _ ->
                lifecycleScope.launch {
                    val db = (requireActivity().application as POSApplication).database
                    db.productDao().deleteProduct(product)
                    Toast.makeText(requireContext(), "Product deleted", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
