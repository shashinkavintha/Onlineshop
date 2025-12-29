package com.luxeattire.backend.controller;

import com.luxeattire.backend.entity.Product;
import com.luxeattire.backend.entity.User;
import com.luxeattire.backend.entity.Wishlist;
import com.luxeattire.backend.repository.ProductRepository;
import com.luxeattire.backend.repository.UserRepository;
import com.luxeattire.backend.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    // Get user's wishlist
    @GetMapping("/{userId}")
    public ResponseEntity<?> getWishlist(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }

        List<Wishlist> items = wishlistRepository.findByUser(user);
        List<Product> products = items.stream()
                .map(Wishlist::getProduct)
                .collect(Collectors.toList());

        return ResponseEntity.ok(products);
    }

    // Add to wishlist
    @PostMapping("/add")
    public ResponseEntity<?> addToWishlist(@RequestBody Map<String, Long> payload) {
        Long userId = payload.get("userId");
        Long productId = payload.get("productId");

        if (userId == null || productId == null) {
            return ResponseEntity.badRequest().body("userId and productId are required");
        }

        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        if (user == null || product == null) {
            return ResponseEntity.badRequest().body("User or Product not found");
        }

        if (wishlistRepository.findByUserAndProduct(user, product).isPresent()) {
            return ResponseEntity.ok("Already in wishlist");
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setUser(user);
        wishlist.setProduct(product);
        wishlistRepository.save(wishlist);

        return ResponseEntity.ok("Added to wishlist");
    }

    // Remove from wishlist
    @DeleteMapping("/remove")
    @Transactional
    public ResponseEntity<?> removeFromWishlist(@RequestParam Long userId, @RequestParam Long productId) {
        try {
            if (!userRepository.existsById(userId) || !productRepository.existsById(productId)) {
                return ResponseEntity.badRequest().body("User or Product not found");
            }

            wishlistRepository.deleteByUserIdAndProductId(userId, productId);
            return ResponseEntity.ok("Removed from wishlist");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    // Check status
    @GetMapping("/check")
    public ResponseEntity<Map<String, Boolean>> checkWishlist(@RequestParam Long userId, @RequestParam Long productId) {
        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        boolean exists = false;
        if (user != null && product != null) {
            exists = wishlistRepository.findByUserAndProduct(user, product).isPresent();
        }

        return ResponseEntity.ok(Map.of("inWishlist", exists));
    }

    // Clear entire wishlist
    @DeleteMapping("/clear/{userId}")
    @Transactional
    public ResponseEntity<?> clearWishlist(@PathVariable Long userId) {
        try {
            if (!userRepository.existsById(userId)) {
                return ResponseEntity.badRequest().body("User not found");
            }

            wishlistRepository.deleteByUserId(userId);
            return ResponseEntity.ok("Wishlist cleared");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}
