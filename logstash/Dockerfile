FROM docker.elastic.co/logstash/logstash:8.12.0

# Put the Postgres JDBC driver where Logstash can find it
RUN mkdir -p /usr/share/logstash/vendor/jar/jdbc \
 && curl -fsSL -o /usr/share/logstash/vendor/jar/jdbc/postgresql-42.7.3.jar \
    https://jdbc.postgresql.org/download/postgresql-42.7.3.jar

# Ensure pipeline directory exists (compose will mount our config)
RUN mkdir -p /usr/share/logstash/pipeline

