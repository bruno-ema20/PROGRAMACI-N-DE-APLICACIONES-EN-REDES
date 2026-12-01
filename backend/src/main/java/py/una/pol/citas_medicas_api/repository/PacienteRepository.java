
package py.una.pol.citas_medicas_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import py.una.pol.citas_medicas_api.entity.Paciente;

public interface PacienteRepository
        extends JpaRepository<Paciente, Long> {

    boolean existsByCedula(String cedula);

    boolean existsByCedulaAndIdNot(
            String cedula, Long id);
}
