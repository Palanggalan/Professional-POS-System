package com.retailpos.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.retailpos.data.Product
import com.retailpos.databinding.CartItemBinding

data class CartItem(
    val product: Product,
    var quantity: Int
) {
    val subtotal: Double
        get() = product.price * quantity
}

class CartAdapter(
    private val onRemoveClick: (CartItem) -> Unit,
    private val onItemClick: (CartItem) -> Unit
) : RecyclerView.Adapter<CartAdapter.CartViewHolder>() {

    private val items = ArrayList<CartItem>()

    fun submitList(newItems: List<CartItem>) {
        items.clear()
        items.addAll(newItems)
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CartViewHolder {
        val binding = CartItemBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return CartViewHolder(binding)
    }

    override fun onBindViewHolder(holder: CartViewHolder, position: Int) {
        val item = items[position]
        holder.bind(item)
    }

    override fun getItemCount(): Int = items.size

    inner class CartViewHolder(private val binding: CartItemBinding) : RecyclerView.ViewHolder(binding.root) {
        fun bind(item: CartItem) {
            binding.cartItemName.text = item.product.name
            binding.cartItemPrice.text = "$${item.product.price} x ${item.quantity}"
            binding.cartItemSubtotal.text = String.format("$%.2f", item.subtotal)

            binding.removeButton.setOnClickListener {
                onRemoveClick(item)
            }
            
            binding.root.setOnClickListener {
                onItemClick(item)
            }
        }
    }
}
