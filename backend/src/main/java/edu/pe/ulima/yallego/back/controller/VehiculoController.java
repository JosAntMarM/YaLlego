// VehiculoController.java
package edu.pe.ulima.yallego.back.controller;

import edu.pe.ulima.yallego.back.dto.AuthDtos.VehiculoRequest;
import edu.pe.ulima.yallego.back.model.*;
import edu.pe.ulima.yallego.back.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/vehiculos")
@CrossOrigin(origins = "*")
public class VehiculoController {
    private final AuthService authService;
    private final VehiculoService vehiculoService;

    public VehiculoController(AuthService authService, VehiculoService vehiculoService) {
        this.authService = authService;
        this.vehiculoService = vehiculoService;
    }

    @PostMapping
    public ResponseEntity<?> registrar(
            @RequestHeader("X-Auth-Token") String token,
            @RequestBody VehiculoRequest req) {
        try {
            Estudiante conductor = authService.validarToken(token);
            Vehiculo v = vehiculoService.registrar(conductor, req);
            return ResponseEntity.ok(Map.of(
                "mensaje", "Se registraron los datos del vehículo",
                "vehiculo", v
            ));
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/mios")
    public ResponseEntity<?> listar(@RequestHeader("X-Auth-Token") String token) {
        try {
            Estudiante conductor = authService.validarToken(token);
            return ResponseEntity.ok(vehiculoService.listarPorConductor(conductor.getId()));
        } catch (SecurityException e) {
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
    }
}