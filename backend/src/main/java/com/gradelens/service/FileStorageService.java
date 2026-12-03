package com.gradelens.service;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/**
 * Saves uploaded files to a folder on disk. Only the generated name is kept in
 * the database.
 */
@Service
public class FileStorageService {

    private static final Set<String> ALLOWED = Set.of("pdf", "doc", "docx", "txt", "png", "jpg", "jpeg", "zip");

    public record StoredFile(String storedName, String originalName) {
    }

    private final Path root;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.root = Path.of(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new IllegalStateException("Could not create the upload folder: " + root, e);
        }
    }

    public StoredFile store(MultipartFile file) {
        String original = cleanName(file.getOriginalFilename());
        String ext = extensionOf(original);
        if (!ALLOWED.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "File type not allowed. Use PDF, DOC, DOCX, TXT, PNG, JPG or ZIP.");
        }

        // random name, so two students uploading "essay.pdf" never overwrite each other
        String storedName = UUID.randomUUID() + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, root.resolve(storedName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save the file");
        }
        return new StoredFile(storedName, original);
    }

    public Resource load(String storedName) {
        try {
            Path path = root.resolve(storedName).normalize();
            if (!path.startsWith(root) || !Files.isReadable(path)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
            }
            return new UrlResource(path.toUri());
        } catch (MalformedURLException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
        }
    }

    // best effort: a leftover file is not worth failing the request over
    public void delete(String storedName) {
        if (storedName == null) {
            return;
        }
        try {
            Path path = root.resolve(storedName).normalize();
            if (path.startsWith(root)) {
                Files.deleteIfExists(path);
            }
        } catch (IOException ignored) {
        }
    }

    // keeps only the file name (no folders) and caps its length
    private String cleanName(String name) {
        String n = name == null ? "" : name.replace('\\', '/');
        n = n.substring(n.lastIndexOf('/') + 1).trim();
        if (n.isEmpty()) {
            n = "file";
        }
        return n.length() > 200 ? n.substring(n.length() - 200) : n;
    }

    private String extensionOf(String name) {
        int dot = name.lastIndexOf('.');
        return dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}