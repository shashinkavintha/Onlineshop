package com.luxeattire.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;

import java.nio.file.Path;
import java.util.UUID;

@Service
@Primary // make this the default if properties allow, or use profiles
@Profile("!local") // Active unless 'local' profile is set
public class SupabaseFileStorageService implements StorageService {

    @Value("${supabase.project.url}")
    private String projectUrl;

    @Value("${supabase.key}")
    private String apiKey;

    private final String bucketName = "product-images";
    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public String store(MultipartFile file) {
        try {
            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            String uploadUrl = projectUrl + "/storage/v1/object/" + bucketName + "/" + filename;

            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + apiKey);
            headers.setContentType(MediaType.valueOf(file.getContentType()));

            HttpEntity<byte[]> requestEntity = new HttpEntity<>(file.getBytes(), headers);

            restTemplate.postForEntity(uploadUrl, requestEntity, String.class);

            // Return the public URL
            return projectUrl + "/storage/v1/object/public/" + bucketName + "/" + filename;
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            System.err.println("Supabase Upload Error: " + e.getStatusCode() + " " + e.getResponseBodyAsString());
            throw new RuntimeException("Failed to upload file to Supabase: " + e.getResponseBodyAsString(), e);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to upload file to Supabase", e);
        }
    }

    @Override
    public Path load(String filename) {
        // Supabase doesn't support local path loading for serveFile
        throw new UnsupportedOperationException("Supabase storage does not support local path loading via this API");
    }
}
