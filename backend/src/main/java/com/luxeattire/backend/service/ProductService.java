package com.luxeattire.backend.service;

import com.luxeattire.backend.entity.Product;
import com.luxeattire.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public List<String> getAllCategories() {
        return productRepository.findDistinctCategories();
    }

    public List<Product> searchProducts(String query, String category, BigDecimal minPrice, BigDecimal maxPrice,
            String sort) {
        List<Product> results = productRepository.findAll(); // Default

        // 1. Filtering Logic
        if (query == null && category == null && minPrice != null && maxPrice != null) {
            results = productRepository.findByPriceBetween(minPrice, maxPrice);
        } else if (query == null && category != null && minPrice != null && maxPrice != null) {
            results = productRepository.findByCategoryIgnoreCaseAndPriceBetween(category, minPrice, maxPrice);
        } else if (query != null && category == null && minPrice != null && maxPrice != null) {
            results = productRepository.findByNameContainingIgnoreCaseAndPriceBetween(query, minPrice, maxPrice);
        } else if (query != null && category != null) {
            results = productRepository.findByNameContainingIgnoreCaseOrCategoryIgnoreCase(query, category);
        } else if (category != null) {
            results = productRepository.findByCategoryIgnoreCase(category);
        } else if (query != null) {
            results = productRepository.findByNameContainingIgnoreCase(query);
        }

        // 2. Sorting Logic (In-memory)
        if (sort != null && !results.isEmpty()) {
            switch (sort) {
                case "price_asc":
                    results.sort(java.util.Comparator.comparing(Product::getPrice));
                    break;
                case "price_desc":
                    results.sort(java.util.Comparator.comparing(Product::getPrice).reversed());
                    break;
                case "newest":
                    results.sort(java.util.Comparator.comparing(Product::getId).reversed());
                    break;
            }
        }

        return results;
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}
