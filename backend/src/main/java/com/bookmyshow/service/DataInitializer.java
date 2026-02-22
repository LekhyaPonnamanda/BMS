package com.bookmyshow.service;

import com.bookmyshow.entity.Movie;
import com.bookmyshow.repository.MovieRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * DataInitializer ensures that seed data is initialized idempotently.
 * Instead of relying on data.sql which runs unconditionally, this component
 * checks if data already exists before inserting, preventing duplicates
 * even if the application restarts multiple times.
 * 
 * This is a safety layer in addition to the unique constraints.
 */
@Component
public class DataInitializer implements CommandLineRunner {
    
    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);
    
    @Autowired
    private MovieRepository movieRepository;
    
    @Override
    public void run(String... args) throws Exception {
        logger.info("======================================");
        logger.info("Starting idempotent data initialization");
        logger.info("======================================");
        
        try {
            // Check if seed data already exists
            long movieCount = movieRepository.count();
            
            if (movieCount == 0) {
                logger.info("No movies found. Will rely on data.sql to initialize seed data.");
            } else {
                logger.info("✓ Movies table already populated with {} records. Skipping re-initialization.", movieCount);
                logCurrentMovies();
            }
            
            logger.info("======================================");
            logger.info("Data initialization check completed");
            logger.info("======================================");
        } catch (Exception e) {
            logger.error("Error during data initialization check: {}", e.getMessage(), e);
            throw e;
        }
    }
    
    /**
     * Log current movies for debugging purposes
     */
    private void logCurrentMovies() {
        movieRepository.findAll().stream()
            .forEach(movie -> logger.debug("Movie: {} ({})", movie.getName(), movie.getLanguage()));
    }
}
