// VehiculoService.java
package edu.pe.ulima.yallego.back.service;

import edu.pe.ulima.yallego.back.dto.AuthDtos.VehiculoRequest;
import edu.pe.ulima.yallego.back.model.*;
import edu.pe.ulima.yallego.back.repository.VehiculoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class VehiculoService {
    private static final Pattern PLACA_PATTERN = Pattern.compile("^[A-Z0-9]{3}-[0-9]{3}$");
    private static final Pattern TEXTO_PATTERN = Pattern.compile("^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\\s-]{2,40}$");

    private final VehiculoRepository repo;

    public VehiculoService(VehiculoRepository repo) {
        this.repo = repo;
    }

    public Vehiculo registrar(Estudiante conductor, VehiculoRequest req) {
        if (conductor.getRol() != Rol.CONDUCTOR) {
            throw new IllegalArgumentException("Solo los usuarios con rol Conductor pueden registrar un vehículo");
        }
        if (req.marca() == null || req.marca().isBlank()) throw new IllegalArgumentException("El campo Marca no puede estar vacío");
        if (req.modelo() == null || req.modelo().isBlank()) throw new IllegalArgumentException("El campo Modelo no puede estar vacío");
        if (req.placa() == null || req.placa().isBlank()) throw new IllegalArgumentException("El campo Placa no puede estar vacío");
        if (req.color() == null || req.color().isBlank()) throw new IllegalArgumentException("El campo Color no puede estar vacío");

        if (!TEXTO_PATTERN.matcher(req.marca().trim()).matches()) throw new IllegalArgumentException("La marca ingresada no es válida");
        if (!TEXTO_PATTERN.matcher(req.modelo().trim()).matches()) throw new IllegalArgumentException("El modelo ingresado no es válido");
        if (!TEXTO_PATTERN.matcher(req.color().trim()).matches()) throw new IllegalArgumentException("El color ingresado no es válido");

        String placa = req.placa().trim().toUpperCase();
        if (!PLACA_PATTERN.matcher(placa).matches()) {
            throw new IllegalArgumentException("La placa ingresada no es válida");
        }
        if (repo.existsByPlaca(placa)) {
            throw new IllegalArgumentException("La placa ya se encuentra registrada");
        }

        Vehiculo v = new Vehiculo();
        v.setMarca(req.marca().trim());
        v.setModelo(req.modelo().trim());
        v.setPlaca(placa);
        v.setColor(req.color().trim());
        v.setConductor(conductor);
        return repo.save(v);
    }

    public List<Vehiculo> listarPorConductor(Long conductorId) {
        return repo.findByConductorId(conductorId);
    }
}