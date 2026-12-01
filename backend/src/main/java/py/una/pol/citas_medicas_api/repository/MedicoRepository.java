
package py.una.pol.citas_medicas_api.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import py.una.pol.citas_medicas_api.entity.Medico;

public interface MedicoRepository
        extends JpaRepository<Medico, Long> {

    boolean existsByRegistroProfesional(
            String registroProfesional);

    boolean existsByRegistroProfesionalAndIdNot(
            String registroProfesional, Long id);

    Optional<Medico> findByUsuario_Username(
            String username);
}
