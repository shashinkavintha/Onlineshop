package com.luxeattire.backend.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Controller
public class FrontendController {

    private final String FRONTEND_PATH = "/Users/shashinkavintha/Documents/Online shop/frontend/";

    @GetMapping("/")
    public String home() {
        return "forward:/index.html";
    }

    @GetMapping("/{page}.html")
    public ResponseEntity<String> serveHtml(@PathVariable String page) throws IOException {
        Path path = Paths.get(FRONTEND_PATH + page + ".html");
        if (Files.exists(path)) {
            String content = Files.readString(path);
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(content);
        }
        return ResponseEntity.notFound().build();
    }

    // Serve HTMLs from subdirectories (e.g. admin/dashboard.html) if needed,
    // but for now the main ones are in root.
    // Admin pages might need another method if they are typically accessed like
    // /admin/dashboard.html
    @GetMapping("/admin/{page}.html")
    public ResponseEntity<String> serveAdminHtml(@PathVariable String page) throws IOException {
        Path path = Paths.get(FRONTEND_PATH + "admin/" + page + ".html");
        if (Files.exists(path)) {
            String content = Files.readString(path);
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(content);
        }
        return ResponseEntity.notFound().build();
    }

    // Serve Assets (CSS, JS, Images) manually since we disabled default handling
    @GetMapping("/assets/**")
    public ResponseEntity<byte[]> serveAssets(jakarta.servlet.http.HttpServletRequest request) throws IOException {
        String requestPath = request.getRequestURI(); // e.g., /assets/css/style.css
        // Remove trailing slash if any, though requestURI usually is clean
        String relPath = requestPath.substring(1); // remove leading /

        Path path = Paths.get(FRONTEND_PATH + relPath);
        if (Files.exists(path)) {
            String mimeType = Files.probeContentType(path);
            if (mimeType == null) {
                // Fallback mime types
                if (path.toString().endsWith(".css"))
                    mimeType = "text/css";
                else if (path.toString().endsWith(".js"))
                    mimeType = "application/javascript";
                else if (path.toString().endsWith(".png"))
                    mimeType = "image/png";
                else if (path.toString().endsWith(".jpg"))
                    mimeType = "image/jpeg";
                else
                    mimeType = "application/octet-stream";
            }

            byte[] content = Files.readAllBytes(path);
            return ResponseEntity.ok()
                    .header("Content-Type", mimeType)
                    .body(content);
        }
        return ResponseEntity.notFound().build();
    }
}
