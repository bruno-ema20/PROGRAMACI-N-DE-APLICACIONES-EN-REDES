
package py.una.pol.citas_medicas_api.config;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import py.una.pol.citas_medicas_api.entity.Usuario;
import py.una.pol.citas_medicas_api.enums.Rol;
import py.una.pol.citas_medicas_api.repository.UsuarioRepository;

@Configuration
public class DataInitializer {

    private static final Logger log =
            LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    public CommandLineRunner initializeData(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username}") String adminUsername,
            @Value("${app.admin.password}") String adminPassword) {

        return args -> {

            String username = adminUsername.trim();

            if (username.isBlank() || username.length() > 50) {
                throw new IllegalStateException(
                    "El nombre del administrador no es válido"
                );
            }

            Optional<Usuario> existingUser =
                    usuarioRepository.findByUsername(username);

            if (existingUser.isPresent()) {

                if (existingUser.get().getRol() != Rol.ADMIN) {
                    throw new IllegalStateException(
                        "El usuario inicial existe pero no es administrador"
                    );
                }

                log.info("El administrador inicial ya existe");

                return;
            }

            if (adminPassword.isBlank()
                    || adminPassword.length() < 8
                    || adminPassword.getBytes(
                        StandardCharsets.UTF_8
                    ).length > 72) {

                throw new IllegalStateException(
                    "Configure ADMIN_PASSWORD con al menos 8 caracteres "
                    + "y un máximo de 72 bytes"
                );
            }

            Usuario admin = new Usuario();

            admin.setUsername(username);

            admin.setPassword(
                passwordEncoder.encode(adminPassword)
            );

            admin.setRol(Rol.ADMIN);

            admin.setActivo(true);

            usuarioRepository.save(admin);

            log.info(
                "Usuario administrador inicial creado correctamente"
            );
        };
    }
}
