extends Node2D


# Called when the node enters the scene tree for the first time.
func _ready() -> void:
	pass # Replace with function body.

@onready var b2: Button =$paso2
@onready var b3: Button =$paso3
@onready var b4: Button =$paso4
@onready var cafeTexto: Label = $TextoCafe



# Called every frame. 'delta' is the elapsed time since the previous frame.
func _process(delta: float) -> void:
	pass

func pressed_centro() -> void:
	get_tree().change_scene_to_file("res://centro.tscn")


func pressed_1_a_2() -> void:
	b2.visible = true

func pressed_2_a_3() -> void:
	b3.visible = true

func pressed_3_a_4() -> void:
	b4.visible = true

func pressed_4_a_imagen() -> void:
	Global.contadorCafe_on(10.0)
	cafeTexto.text = "Cafe recien hecho esperandote en tu mesa!"
	cafeTexto.add_theme_font_size_override("font_size", 30)
