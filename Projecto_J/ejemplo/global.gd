extends Node

signal tecla_objetivo_cambiada

var tecla_activa: String = ""
var tiempo_teclado: float = 0.0
var limite_por_tecla: float = 5.0
var minimo_limite_por_tecla: float = 0.0 # 0.5

#var cafe_echo: bool = false
var cafe_contador_echo: bool = false
var puntos: int = 0
var puntos_teclado: int = 0

var tiempoCafe_res: float = 30.0
var tiempoCafe_on: bool = false

var teclaIluminada: String = ""

func contadorCafe_on(segundos: float = 30.0) -> void:
	tiempoCafe_res = segundos
	tiempoCafe_on = true	

func _process(delta: float) -> void:
	if tiempoCafe_on:
		cafe_contador_echo = true
		tiempoCafe_res -= delta
		
		if tiempoCafe_res <= 0.0:
			tiempoCafe_res = 0.0
			tiempoCafe_on = false
			cafe_contador_echo = false
	
	if teclaIluminada != "":
		tiempo_teclado -= delta
		
		if tiempo_teclado <= 0.0:
			teclaIluminada = ""
			tecla_objetivo_cambiada.emit()
			puntos_teclado = 0


func sumaPuntos():
	if cafe_contador_echo:
		puntos += 2
	puntos += 1

func miniJuegoTeclado() -> void:
	var teclas = [
		"Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P",
		"A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ",
		"Z", "X", "C", "V", "B", "N", "M", "COMA", "PUNTO"]
	
	if teclaIluminada != "":
		teclas.erase(teclaIluminada)
		limite_por_tecla = max(minimo_limite_por_tecla, limite_por_tecla - 0.2)
		if puntos_teclado > 25:
			puntos_teclado += 3
			puntos += 3
		if puntos_teclado > 10:
			puntos_teclado += 2
			puntos += 2
		puntos_teclado += 1
		puntos += 1
		
	
	teclaIluminada = teclas.pick_random()
	tiempo_teclado = limite_por_tecla - 0.5
	tecla_objetivo_cambiada.emit()
