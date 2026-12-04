extends Node2D

@onready var taza: Sprite2D = $Taza
@onready var tiempoCafe: Label = $TiempoCafe
@onready var contadorCafe: Timer = $ContadorCafe

@onready var puntos: Label = $Puntos

@onready var teclas_teclado: Array[Button] = [] #[$Q, $W ,$E ,$R ,$T ,$Y ,$U, $I ,$O, $P, $A ,$S ,$D ,$F ,$G ,$H ,$J ,$K ,$L ,$Ñ ,$Z ,$X ,$C ,$V ,$B ,$N ,$M ,$COMA ,$PUNTO]


# Called when the node enters the scene tree for the first time.
func _ready() -> void:
	reset_color_teclado()
	for nombre in [
		"Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P",
		"A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ",
		"Z", "X", "C", "V", "B", "N", "M", "COMA", "PUNTO"]:
			var tecla = find_child(nombre, true, false) as Button
			if tecla != null:
				teclas_teclado.append(tecla)
				
				var fondoTecla = StyleBoxFlat.new()
				fondoTecla.bg_color = Color.BLACK
				tecla.add_theme_stylebox_override("normal", fondoTecla)
				tecla.add_theme_stylebox_override("hover", fondoTecla)
				tecla.add_theme_stylebox_override("pressed", fondoTecla)
				
				tecla.pressed.connect(tecla_tecleada.bind(nombre))
	
	Global.tecla_objetivo_cambiada.connect(reset_color_teclado)
	reset_color_teclado()
	
# Called every frame. 'delta' is the elapsed time since the previous frame.
@warning_ignore("unused_parameter")
func _process(delta: float) -> void:
	tiempoCafe.text = "%.1f" % Global.tiempoCafe_res
	tiempoCafe.visible = Global.cafe_contador_echo
	taza.visible = Global.cafe_contador_echo
	
	puntos.text = str(Global.puntos)

	if Global.teclaIluminada != "":
		var iluminado = find_child(Global.teclaIluminada, true, false) as Button
		if iluminado != null:
			var estilo = iluminado.get_theme_stylebox("normal") as StyleBoxFlat
			if estilo != null:
				var porcen_tiempo_teclado = clamp(Global.tiempo_teclado / Global.limite_por_tecla, 0.1, 1.0)
				
				estilo.bg_color = Color.RED.lerp(Color.GREEN, porcen_tiempo_teclado)

func _input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_Q:
			tecla_tecleada("Q")
		if event.keycode == KEY_W:
			tecla_tecleada("W")
		if event.keycode == KEY_E:
			tecla_tecleada("E")
		if event.keycode == KEY_R:
			tecla_tecleada("R")
		if event.keycode == KEY_T:
			tecla_tecleada("T")
		if event.keycode == KEY_Y:
			tecla_tecleada("Y")
		if event.keycode == KEY_U:
			tecla_tecleada("U")
		if event.keycode == KEY_I:
			tecla_tecleada("I")
		if event.keycode == KEY_O:
			tecla_tecleada("O")
		if event.keycode == KEY_P:
			tecla_tecleada("P")
		
		if event.keycode == KEY_A:
			tecla_tecleada("A")
		if event.keycode == KEY_S:
			tecla_tecleada("S")
		if event.keycode == KEY_D:
			tecla_tecleada("D")
		if event.keycode == KEY_F:
			tecla_tecleada("F")
		if event.keycode == KEY_G:
			tecla_tecleada("G")
		if event.keycode == KEY_H:
			tecla_tecleada("H")
		if event.keycode == KEY_J:
			tecla_tecleada("J")
		if event.keycode == KEY_K:
			tecla_tecleada("K")
		if event.keycode == KEY_L:
			tecla_tecleada("L")
		if event.keycode == KEY_SEMICOLON:
			tecla_tecleada("Ñ")
		
		if event.keycode == KEY_Z:
			tecla_tecleada("Z")
		if event.keycode == KEY_X:
			tecla_tecleada("X")
		if event.keycode == KEY_C:
			tecla_tecleada("C")
		if event.keycode == KEY_V:
			tecla_tecleada("V")
		if event.keycode == KEY_B:
			tecla_tecleada("B")
		if event.keycode == KEY_N:
			tecla_tecleada("N")
		if event.keycode == KEY_M:
			tecla_tecleada("M")
		if event.keycode == KEY_COMMA:
			tecla_tecleada("COMA")
		if event.keycode == KEY_PERIOD:
			tecla_tecleada("PUNTO")


func pressed_izq() -> void:
	get_tree().change_scene_to_file("res://izq.tscn")


func pressed_der() -> void:
	get_tree().change_scene_to_file("res://derecha.tscn")


func _on_raton_pressed() -> void:
	Global.sumaPuntos()


func _start_miniJuego_teclado() -> void:
	Global.miniJuegoTeclado()
	reset_color_teclado()

func  reset_color_teclado() -> void:
	for tecla in teclas_teclado:
		var fondoTecla = tecla.get_theme_stylebox("normal") as StyleBoxFlat
		if fondoTecla != null:
			fondoTecla.bg_color = Color.BLACK
		
	if Global.teclaIluminada != "":
		var iluminada = find_child(Global.teclaIluminada, true, false) as Button
		if iluminada != null:
			var fondoTeclaCambiada = iluminada.get_theme_stylebox("normal") as StyleBoxFlat
			if fondoTeclaCambiada != null:
				fondoTeclaCambiada.bg_color = Color.GREEN

func tecla_tecleada(letra_tecla: String) -> void:
	if Global.teclaIluminada == letra_tecla:
		Global.miniJuegoTeclado()
		reset_color_teclado()
