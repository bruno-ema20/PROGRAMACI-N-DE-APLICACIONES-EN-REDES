
package py.una.pol.citas_medicas_api.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

    @NotBlank(message = "El usuario es obligatorio")
    @Size(max = 50)
    String username,

    @NotBlank(message = "La contraseña es obligatoria")
    String password

) {
    @Override
    public String toString() {
        return "LoginRequest[username=" + username
                + ", password=PROTEGIDA]";
    }
}
