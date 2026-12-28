package com.ielts.mastery.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.net.URI;

@Configuration
public class DataSourceConfig {

    @Value("${DATABASE_URL:}")
    private String databaseUrl;

    @Value("${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/ielts_mastery}")
    private String springDatasourceUrl;

    @Value("${SPRING_DATASOURCE_USERNAME:postgres}")
    private String springDatasourceUsername;

    @Value("${SPRING_DATASOURCE_PASSWORD:postgres}")
    private String springDatasourcePassword;

    @Bean
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        config.setDriverClassName("org.postgresql.Driver");
        config.setMaximumPoolSize(5);
        config.setMinimumIdle(0);
        config.setConnectionTimeout(30000);
        config.setIdleTimeout(300000);
        config.setMaxLifetime(540000);
        config.setKeepaliveTime(60000);
        config.setInitializationFailTimeout(-1);

        String rawUrl = (databaseUrl != null && !databaseUrl.isBlank()) ? databaseUrl.trim() : springDatasourceUrl.trim();

        if (rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://")) {
            URI uri = URI.create(rawUrl);
            String host = uri.getHost();
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getPath();
            String query = uri.getRawQuery();

            StringBuilder jdbc = new StringBuilder("jdbc:postgresql://")
                    .append(host).append(":").append(port).append(path);
            if (query != null && !query.isBlank()) {
                jdbc.append("?").append(query);
            } else if (!host.equals("localhost") && !host.equals("127.0.0.1")) {
                jdbc.append("?sslmode=require");
            }
            config.setJdbcUrl(jdbc.toString());

            String userInfo = uri.getRawUserInfo();
            if (userInfo != null && userInfo.contains(":")) {
                String[] parts = userInfo.split(":", 2);
                config.setUsername(parts[0]);
                config.setPassword(parts[1]);
            } else {
                config.setUsername(springDatasourceUsername);
                config.setPassword(springDatasourcePassword);
            }
        } else {
            config.setJdbcUrl(rawUrl);
            config.setUsername(springDatasourceUsername);
            config.setPassword(springDatasourcePassword);
        }

        return new HikariDataSource(config);
    }
}
