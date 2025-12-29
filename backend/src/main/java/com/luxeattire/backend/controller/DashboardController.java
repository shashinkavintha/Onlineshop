package com.luxeattire.backend.controller;

import com.luxeattire.backend.service.CustomerService;
import com.luxeattire.backend.service.OrderService;
import com.luxeattire.backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*") // Allow all for dev
public class DashboardController {

    @Autowired
    private ProductService productService;
    @Autowired
    private OrderService orderService;
    @Autowired
    private CustomerService customerService;

    @GetMapping("/stats")
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProducts", productService.getAllProducts().size());
        stats.put("totalOrders", orderService.getAllOrders().size());
        stats.put("totalCustomers", customerService.getAllCustomers().size());
        stats.put("totalRevenue", 12500); // Mock for now, would sum from orders
        return stats;
    }
}
