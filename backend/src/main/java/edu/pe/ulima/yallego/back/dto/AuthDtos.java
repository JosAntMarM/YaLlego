package edu.pe.ulima.yallego.back.dto;

public class AuthDtos {
    public record RegistroRequest(String correo, String password, String rol, boolean aceptaTerminos) {}
    public record VerificarRequest(String correo, String codigo) {}
    public record LoginRequest(String correo, String password) {}
    public record VehiculoRequest(String marca, String modelo, String placa, String color) {}
}