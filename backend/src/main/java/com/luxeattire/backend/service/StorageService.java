package com.luxeattire.backend.service;

import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;

public interface StorageService {
    String store(MultipartFile file);

    Path load(String filename);
}
