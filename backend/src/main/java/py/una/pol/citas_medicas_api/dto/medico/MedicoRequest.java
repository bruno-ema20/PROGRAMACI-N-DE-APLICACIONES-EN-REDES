
package py.una.pol.citas_medicas_api.dto.medico;

import jakarta.validation.constraints.*;

public record MedicoRequest(

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 80)
    String nombre,

    @NotBlank(message = "El apellido es obligatorio")
    @Size(max = 80)
    String apellido,

    @NotBlank(message = "La especialidad es obligatoria")
    @Size(max = 100)
    String especialidad,

    @NotBlank(message = "El registro profesional es obligatorio")
    @Size(max = 30)
    String registroProfesional,

    @Size(max = 20)
    String telefono,

    @NotBlank(message = "El usuario es obligatorio")
    @Size(min = 4, max = 50)
    String username,

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 8, max = 72,
          message = "La contraseña debe tener entre 8 y 72 caracteres")
    String password

) {
    @Override
    public String toString() {
        return "MedicoRequest[username=" + username
                + ", password=PROTEGIDA]";
    }
}
