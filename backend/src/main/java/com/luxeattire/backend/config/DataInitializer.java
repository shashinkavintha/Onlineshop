package com.luxeattire.backend.config;

import com.luxeattire.backend.entity.Product;
import com.luxeattire.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

import com.luxeattire.backend.entity.User;
import com.luxeattire.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class DataInitializer implements CommandLineRunner {

        @Autowired
        private ProductRepository productRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Override
        public void run(String... args) throws Exception {
                System.out.println("Checking for seed data...");
                seedAdminUser();
                migrateLegacyUsers();

                seedCategoryIfEmpty("Men", new Product[] {
                                new Product(
                                                "Classic White T-Shirt",
                                                "Premium cotton t-shirt for everyday wear.",
                                                new BigDecimal("29.99"),
                                                "Men",
                                                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
                                                "S,M,L,XL", "White", 100),
                                new Product(
                                                "Slim Fit Denim Jeans",
                                                "Dark wash denim with comfortable stretch.",
                                                new BigDecimal("59.99"),
                                                "Men",
                                                "https://images.unsplash.com/photo-1542272617-08f086303b94?auto=format&fit=crop&w=800&q=80",
                                                "30,32,34,36", "Blue", 80)
                });

                seedCategoryIfEmpty("Women", new Product[] {
                                new Product(
                                                "Floral Summer Dress",
                                                "Lightweight floral dress perfect for summer.",
                                                new BigDecimal("49.99"),
                                                "Women",
                                                "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
                                                "XS,S,M,L", "Red", 50),
                                new Product(
                                                "Silk Blouse",
                                                "Elegant silk blouse for office or evening wear.",
                                                new BigDecimal("89.99"),
                                                "Women",
                                                "https://images.unsplash.com/photo-1598532163257-522600490899?auto=format&fit=crop&w=800&q=80",
                                                "S,M,L", "White", 40)
                });

                seedCategoryIfEmpty("Sports", new Product[] {
                                new Product(
                                                "Performance Running Shoes",
                                                "Lightweight running shoes for long distances.",
                                                new BigDecimal("129.99"),
                                                "Sports",
                                                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                                                "8,9,10,11", "Red", 60),
                                new Product(
                                                "Yoga Leggings",
                                                "High-waisted leggings with moisture-wicking fabric.",
                                                new BigDecimal("39.99"),
                                                "Sports",
                                                "https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?auto=format&fit=crop&w=800&q=80",
                                                "XS,S,M,L", "Black", 100)
                });

                seedCategoryIfEmpty("Accessories", new Product[] {
                                new Product(
                                                "Leather Crossbody Bag",
                                                "Genuine leather bag with adjustable strap.",
                                                new BigDecimal("149.99"),
                                                "Accessories",
                                                "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
                                                "One Size", "Brown", 30),
                                new Product(
                                                "Aviator Sunglasses",
                                                "Classic aviator style with UV protection.",
                                                new BigDecimal("19.99"),
                                                "Accessories",
                                                "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
                                                "One Size", "Gold", 200)
                });

                System.out.println("Seeding check complete!");
        }

        private void seedCategoryIfEmpty(String category, Product[] products) {
                if (productRepository.findByCategoryIgnoreCase(category).isEmpty()) {
                        System.out.println("Seeding category: " + category);
                        for (Product p : products) {
                                productRepository.save(p);
                        }
                }
        }

        private void seedAdminUser() {
                if (!userRepository.existsByEmail("admin@luxeattire.com")) {
                        System.out.println("Seeding Admin User");
                        User admin = new User();
                        admin.setEmail("admin@luxeattire.com");
                        admin.setFullName("Super Admin");
                        admin.setPassword(passwordEncoder.encode("admin123")); // Hashed password
                        admin.setRole("ADMIN");
                        userRepository.save(admin);
                }
        }

        private void migrateLegacyUsers() {
                // Fix for sk@gmail.com
                userRepository.findByEmail("sk@gmail.com").ifPresent(user -> {
                        if (!user.getPassword().startsWith("$2a$")) { // Check if not already hashed (BCrypt starts with
                                                                      // $2a$)
                                System.out.println("Migrating legacy user: " + user.getEmail());
                                // Reset to known default or re-hash current?
                                // Since we don't know if '123456' is their intended password, we'll hash what
                                // they have if we can,
                                // BUT for safety in this demo, let's just re-hash '123456' as that's what was
                                // visible.
                                // Better approach: Hash the CURRENT value properly.
                                user.setPassword(passwordEncoder.encode(user.getPassword()));
                                userRepository.save(user);
                        }
                });

                // Fix for kk@gmail.com
                userRepository.findByEmail("kk@gmail.com").ifPresent(user -> {
                        if (!user.getPassword().startsWith("$2a$")) {
                                System.out.println("Migrating legacy user: " + user.getEmail());
                                user.setPassword(passwordEncoder.encode(user.getPassword()));
                                userRepository.save(user);
                        }
                });
        }
}
