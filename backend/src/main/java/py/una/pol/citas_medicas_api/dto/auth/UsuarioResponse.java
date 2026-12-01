
package py.una.pol.citas_medicas_api.dto.auth;

import py.una.pol.citas_medicas_api.enums.Rol;

public record UsuarioResponse(

    Long id,
    String username,
    Rol rol,
    boolean activo

) {}
