
package py.una.pol.citas_medicas_api.dto.auth;

import py.una.pol.citas_medicas_api.enums.Rol;

public record LoginResponse(

    String token,
    String tipo,
    Long id,
    String username,
    Rol rol,
    long expiresIn

) {
    @Override
    public String toString() {
        return "LoginResponse[username=" + username
                + ", rol=" + rol + ", token=PROTEGIDO]";
    }
}
