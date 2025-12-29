package com.luxeattire.backend.controller;

import com.luxeattire.backend.entity.Product;
import com.luxeattire.backend.entity.Review;
import com.luxeattire.backend.entity.User;
import com.luxeattire.backend.repository.ProductRepository;
import com.luxeattire.backend.repository.ReviewRepository;
import com.luxeattire.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping("/product/{productId}")
    public List<Review> getProductReviews(@PathVariable Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    @GetMapping
    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> addReview(@RequestBody ReviewRequest request) {
        User user = userRepository.findById(request.userId).orElse(null);
        Product product = productRepository.findById(request.productId).orElse(null);

        if (user == null || product == null) {
            return ResponseEntity.badRequest().body("User or Product not found");
        }

        Review review = new Review(request.rating, request.comment, user, product);
        review.setCreatedAt(LocalDateTime.now());
        Review saved = reviewRepository.save(review);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id) {
        if (!reviewRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        reviewRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    public static class ReviewRequest {
        public Long userId;
        public Long productId;
        public Integer rating;
        public String comment;
    }
}
