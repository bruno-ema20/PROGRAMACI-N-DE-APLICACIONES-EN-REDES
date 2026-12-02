
package py.una.pol.citas_medicas_api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import py.una.pol.citas_medicas_api.entity.Usuario;
import py.una.pol.citas_medicas_api.repository.UsuarioRepository;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey signingKey;

    private final long expiration;

    private final UsuarioRepository usuarioRepository;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration}") long expiration,
            UsuarioRepository usuarioRepository
    ) {

        this.signingKey = Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(secret)
        );

        if (expiration <= 0) {
            throw new IllegalArgumentException(
                    "La expiración del JWT debe ser positiva"
            );
        }

        this.expiration = expiration;

        this.usuarioRepository = usuarioRepository;
    }

    public String generateToken(Usuario usuario) {

        Date now = new Date();

        return Jwts.builder()

                .subject(usuario.getUsername())

                .claim("userId", usuario.getId())

                .claim("rol", usuario.getRol().name())

                .issuedAt(now)

                .expiration(
                        new Date(now.getTime() + expiration)
                )

                .signWith(signingKey, Jwts.SIG.HS256)

                .compact();
    }

    public String extractUsername(String token) {

        return extractAllClaims(token).getSubject();
    }

    public Long extractUserId(String token) {

        return extractAllClaims(token)
                .get("userId", Long.class);
    }

    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {

        Claims claims = extractAllClaims(token);

        String username = claims.getSubject();

        Long userId = claims.get("userId", Long.class);

        if (userId == null || username == null) {
            return false;
        }

        if (!username.equals(userDetails.getUsername())) {
            return false;
        }

        if (!claims.getExpiration().after(new Date())) {
            return false;
        }

        if (!userDetails.isEnabled()
                || !userDetails.isAccountNonLocked()
                || !userDetails.isAccountNonExpired()
                || !userDetails.isCredentialsNonExpired()) {

            return false;
        }

        return usuarioRepository.findById(userId)

                .filter(Usuario::isActivo)

                .filter(usuario ->
                        usuario.getUsername().equals(username)
                )

                .isPresent();
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parser()

                .verifyWith(signingKey)

                .build()

                .parseSignedClaims(token)

                .getPayload();
    }

    public long getExpiration() {

        return expiration;
    }
}
