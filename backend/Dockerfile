# Multi-stage Dockerfile for Spring Boot 3.3.5 + Java 21
FROM maven:3.9.9-eclipse-temurin-21 AS builder
WORKDIR /app
# Use Google's official Maven Central mirror to avoid HTTP 429 rate limits on shared cloud build IPs
RUN mkdir -p /root/.m2 && printf '%s\n' \
  '<settings><mirrors><mirror><id>google-maven-central</id><name>GCS Maven Central mirror</name><url>https://maven-central.storage-download.googleapis.com/maven2</url><mirrorOf>central</mirrorOf></mirror></mirrors></settings>' \
  > /root/.m2/settings.xml
COPY pom.xml .
RUN mvn -q -B -DskipTests -Dmaven.artifact.threads=2 dependency:resolve dependency:resolve-plugins
COPY src ./src
RUN mvn -q -B -DskipTests -Dmaven.artifact.threads=2 -Dmaven.wagon.http.retryHandler.count=5 package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/ielts-mastery-backend-1.0.0.jar app.jar
ENV PORT=8080
EXPOSE 8080
# Tuned for 512 MB / 0.1 vCPU free containers (fast startup + prevents OOM Kill / 502 Bad Gateway)
CMD ["sh", "-c", "java -Xms128m -Xmx256m -XX:MaxMetaspaceSize=112m -Xss256k -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:CICompilerCount=1 -Djava.security.egd=file:/dev/./urandom -Dserver.port=${PORT:-8080} -jar app.jar"]
