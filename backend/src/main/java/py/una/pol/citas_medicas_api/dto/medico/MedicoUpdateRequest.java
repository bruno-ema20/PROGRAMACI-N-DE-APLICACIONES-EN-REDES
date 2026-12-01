
package py.una.pol.citas_medicas_api.dto.medico;

import jakarta.validation.constraints.*;

public record MedicoUpdateRequest(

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
    String telefono

) {}
