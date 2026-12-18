extends Node3D
var camera: Camera3D
var unit_names: Array[String] = ["Greetings","Family","Numbers","Food","Home","School","Daily life","Clothes","Animals","Town","Weather","Travel","Past events","Future plans","Health","Comparisons","Shopping","Work","Experiences","Directions","Restaurants","Hotels","Transport","Technology","Hobbies","Sports","Money","Education","Environment","Feelings","Cooking","Life stories","Work and careers","Travel problems","Healthy habits","Media and news","Future ambitions","Relationships","Shopping and complaints","Learning strategies","Community and volunteering","Making decisions","Housing","Culture and traditions","Science and discovery","Digital safety","Public services","Solving problems","Art and entertainment","Nature and conservation","Communication","Personal achievements","Negotiation","Economics","Research","Technology ethics","Diplomacy","Psychology","Academic writing","Journalism","Climate policy","Leadership","International business","Law and justice","Globalization","Artificial intelligence","Philosophy","Financial management","Public speaking","Social issues","Career development","Critical thinking","Argumentation","Research methods","Literary analysis","Policy analysis","Professional diplomacy","Idiomatic language","Academic writing","International economics","Human behavior","Storytelling","Formal correspondence","Persuasive writing","Complex grammar","Debate","Ethics","Scientific innovation","Cultural identity","Media literacy","Strategic leadership","Critical analysis"]
var first_unit := 0
var section_picker: OptionButton
var station_names := ["Vocabulary","Grammar","Practice","Conversation","Reading","Vocabulary","Grammar","Practice","Conversation","Reading"]
var station_positions: Array[Vector3] = []
var lesson_panel: Panel
var lesson_layer: CanvasLayer
var lesson_title: Label
var lesson_feedback: Label
var touch_start := Vector2.ZERO
var touch_moved := false
var selected_station := 0
var question_index := 0
var xp := 0
var completed: Array[int] = []
var station_labels: Array[Label3D] = []
var station_tops: Array[MeshInstance3D] = []
var xp_label: Label
var next_button: Button
var extra_questions := [["Which word means goodbye?","Which is a polite word?"],["She ___ my friend.","They ___ students."],["Choose the correct spelling.","Choose the correct spelling."],["What is your name?","Nice to meet you."],["Anna likes apples. What does she like?","Ben lives in a town. Where does he live?"]]
var extra_answers := [[["Bye","Hello","Yes"],["Please","Table","Blue"]],[["is","am","are"],["are","is","am"]],[["Teacher","Techer","Teachar"],["School","Scool","Skool"]],[["My name is Ali.","I am ten years old.","Good night."],["Nice to meet you too.","I am a book.","Yesterday."]],[["Apples","Bananas","Rice"],["In a town","In a forest","On a ship"]]]
var quiz_data := [[["Translate into Tajik: hello","салом","хайр","ташаккур",0],["Translate into Tajik: goodbye","хайр","ташаккур","лутфан",0],["Translate into Tajik: thanks","ташаккур","лутфан","бубахшед",0],["Translate into Tajik: please","лутфан","бубахшед","ном",0],["Translate into Tajik: sorry","бубахшед","ном","дӯст",0],["Translate into Tajik: name","ном","дӯст","субҳ",0],["Translate into Tajik: friend","дӯст","субҳ","шаб",0],["Translate into Tajik: morning","субҳ","шаб","шом",0],["Translate into Tajik: night","шаб","шом","хуш омадед",0],["Translate into Tajik: evening","шом","хуш омадед","ҳа",0],["Translate into Tajik: welcome","хуш омадед","ҳа","не",0],["Translate into Tajik: yes","ҳа","не","хуб",0],["Translate into Tajik: no","не","хуб","нағз",0],["Translate into Tajik: good","хуб","нағз","вохӯрдан",0],["Translate into Tajik: fine","нағз","вохӯрдан","имрӯз",0],["Translate into Tajik: meet","вохӯрдан","имрӯз","фардо",0],["Translate into Tajik: today","имрӯз","фардо","салом",0],["Translate into Tajik: tomorrow","фардо","салом","хайр",0]],[["Use am with I, is with he/she/it, and are with you/we/they. Negative: I am not. Question: Are you a student?\n\nChoose the correct example.","I am Ali.","I is Ali.","I are Ali.",0]],[["Choose the English word: салом","hello","thanks","please",0],["Choose the English word: хайр","goodbye","please","sorry",0],["Choose the English word: ташаккур","thanks","sorry","name",0],["Choose the English word: лутфан","please","name","friend",0],["Choose the English word: бубахшед","sorry","friend","morning",0],["Choose the English word: ном","name","morning","night",0],["Choose the English word: дӯст","friend","night","evening",0],["Choose the English word: субҳ","morning","evening","welcome",0]],[["Hello! What is your name?","My name is Ali.","A number.","Yesterday.",0]],[["My name is Ali. I am a student.\n\nWhat is his name?","Ali","Tom","John",0]],[["Translate into Tajik: mother","модар","падар","бародар",0],["Translate into Tajik: father","падар","бародар","хоҳар",0],["Translate into Tajik: brother","бародар","хоҳар","писар",0],["Translate into Tajik: sister","хоҳар","писар","духтар",0],["Translate into Tajik: son","писар","духтар","оила",0],["Translate into Tajik: daughter","духтар","оила","кӯдак",0],["Translate into Tajik: family","оила","кӯдак","волидон",0],["Translate into Tajik: baby","кӯдак","волидон","амак",0],["Translate into Tajik: parents","волидон","амак","хола",0],["Translate into Tajik: uncle","амак","хола","амакбача",0],["Translate into Tajik: aunt","хола","амакбача","бибӣ",0],["Translate into Tajik: cousin","амакбача","бибӣ","бобо",0],["Translate into Tajik: grandmother","бибӣ","бобо","фарзанд",0],["Translate into Tajik: grandfather","бобо","фарзанд","кӯдакон",0],["Translate into Tajik: child","фарзанд","кӯдакон","шавҳар",0],["Translate into Tajik: children","кӯдакон","шавҳар","ҳамсар",0],["Translate into Tajik: husband","шавҳар","ҳамсар","модар",0],["Translate into Tajik: wife","ҳамсар","модар","падар",0]],[["My, your, his, her, our and their show possession. They come before nouns: my book, her sister.\n\nChoose the correct example.","This is my mother.","This is I mother.","This is me mother.",0]],[["Choose the English word: модар","mother","brother","sister",0],["Choose the English word: падар","father","sister","son",0],["Choose the English word: бародар","brother","son","daughter",0],["Choose the English word: хоҳар","sister","daughter","family",0],["Choose the English word: писар","son","family","baby",0],["Choose the English word: духтар","daughter","baby","parents",0],["Choose the English word: оила","family","parents","uncle",0],["Choose the English word: кӯдак","baby","uncle","aunt",0]],[["Who is she?","She is my sister.","A number.","Yesterday.",0]],[["I have one brother and two sisters.\n\nHow many sisters?","Two","One","Three",0]]]
var questions := ["What does Hello mean?","I ___ a student.","Choose the correct spelling.","How are you?","Tom has a dog. What pet does Tom have?"]
var answers := [["A greeting","A number","A color"],["am","is","are"],["Friend","Freind","Frend"],["I'm fine, thanks.","Good night yesterday.","A book."],["A dog","A cat","A bird"]]
var travel := 0.0
var elapsed := 0.0
var crowns: Array[MeshInstance3D] = []
var crown_origins: Array[Vector3] = []
var target_travel := 0.0
var plants: Array[Node3D] = []
var plant_origins: Array[Vector3] = []
var water: Array[MeshInstance3D] = []
var rng := RandomNumberGenerator.new()
func material(c: Color, rough := 0.85) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	return m
func mesh_at(mesh: Mesh, p: Vector3, m: Material) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	n.mesh = mesh
	n.position = p
	n.material_override = m
	add_child(n)
	return n
func ball(p: Vector3, s: Vector3, m: Material) -> MeshInstance3D:
	var sphere := SphereMesh.new()
	sphere.radial_segments = 16
	sphere.rings = 8
	var n := mesh_at(sphere, p, m)
	n.scale = s
	return n
func path_x(z: float) -> float:
	return sin(z * 0.13) * 4.0
func asset_at(path: String, p: Vector3, height: float) -> Node3D:
	var packed := load(path) as PackedScene
	if packed == null:
		return null
	var root := Node3D.new()
	add_child(root)
	var model := packed.instantiate() as Node3D
	root.add_child(model)
	var bounds := AABB()
	var first := true
	for item in model.find_children("*", "MeshInstance3D", true, false):
		var mesh := item as MeshInstance3D
		var b := mesh.global_transform * mesh.get_aabb()
		if first:
			bounds = b
			first = false
		else:
			bounds = bounds.merge(b)
	if first or bounds.size.y < 0.001:
		root.queue_free()
		return null
	var factor := height / bounds.size.y
	model.position = -Vector3(bounds.get_center().x,bounds.position.y,bounds.get_center().z)
	root.scale = Vector3.ONE * factor
	root.position = p
	root.rotation.y = rng.randf_range(0,TAU)
	return root
func _ready():
	if OS.has_feature("web"):
		first_unit = clampi(int(str(JavaScriptBridge.eval("new URLSearchParams(location.search).get('unit') || '0'", true))),0,91)
	rng.seed = 2026
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color("#a8e3fa")
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color("#d6e8ff")
	env.environment.ambient_light_energy = 0.48
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48,-35,0)
	sun.shadow_enabled = false
	sun.directional_shadow_max_distance = 45.0
	sun.light_energy = 0.48
	add_child(sun)
	var grass := material(Color("#527d32"))
	var noise := FastNoiseLite.new()
	noise.frequency = 0.12
	var tex := NoiseTexture2D.new()
	tex.width = 256
	tex.height = 256
	tex.seamless = true
	tex.noise = noise
	var gradient := Gradient.new()
	gradient.colors = PackedColorArray([Color("#438c45"), Color("#78b951")])
	tex.color_ramp = gradient
	grass.albedo_color = Color.WHITE
	grass.albedo_texture = tex
	grass.uv1_triplanar = true
	grass.uv1_scale = Vector3(0.6,0.6,0.6)
	var ground := BoxMesh.new()
	ground.size = Vector3(100,0.5,260)
	mesh_at(ground,Vector3(0,-0.3,-100),grass)
	var roadbed := BoxMesh.new()
	roadbed.size = Vector3(4.15,0.18,1.16)
	var gold := material(Color("#e8b74c"),0.35)
	var purple := material(Color("#8051bb"))
	for i in range(98):
		var z := -float(i)*0.96
		var x := path_x(z)
		var angle := atan(cos(z*0.13)*0.52)
		mesh_at(roadbed,Vector3(x,0.04,z),purple).rotation.y = angle
		for j in range(0):
			var tile := BoxMesh.new()
			tile.size = Vector3(0.81,0.15,1.04)
			var stone := material(Color("#8051bb").lightened(rng.randf_range(0,0.13)))
			var n := mesh_at(tile,Vector3(x+cos(angle)*(j-2)*0.78,0.04,z-sin(angle)*(j-2)*0.78),stone)
			n.rotation.y = angle
		for side in [-1,1]:
			var edge := BoxMesh.new()
			edge.size = Vector3(0.22,0.22,1.06)
			mesh_at(edge,Vector3(x+cos(angle)*side*2.05,0.1,z-sin(angle)*side*2.05),gold).rotation.y = angle
		if i == 0 or i == 50:
			var topic_index := mini(first_unit + int(i / 50.0),91)
			var banner := Label3D.new()
			banner.text = "UNIT "+str(topic_index+1)+"\n"+unit_names[topic_index]
			banner.font_size = 58
			banner.pixel_size = 0.009
			banner.billboard = BaseMaterial3D.BILLBOARD_ENABLED
			banner.modulate = Color("#fff0b0")
			banner.outline_size = 8
			banner.no_depth_test = true
			banner.position = Vector3(x-4.8,3.6,z-1.2)
			add_child(banner)
			var header := BoxMesh.new()
			header.size = Vector3(4.9,1.65,0.22)
			mesh_at(header,Vector3(x-4.8,3.6,z-1.7),purple)
			for side in [-1,1]:
				var pillar := BoxMesh.new()
				pillar.size = Vector3(0.22,4.4,0.24)
				mesh_at(pillar,Vector3(x-4.8+side*2.4,2.2,z-1.7),gold)
		if i%10 == 4:
			station_positions.append(Vector3(x,0.65,z))
			var label := Label3D.new()
			label.text = station_names[station_positions.size()-1]
			label.font_size = 34
			label.pixel_size = 0.009
			label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
			label.outline_size = 4
			label.no_depth_test = true
			label.render_priority = 2
			label.position = Vector3(x,2.9,z)
			var plaque := Sprite3D.new()
			var plaque_image := Image.create(320,128,false,Image.FORMAT_RGBA8)
			plaque_image.fill(Color.TRANSPARENT)
			for py in range(128):
				for px in range(320):
					var dx := maxf(absf(px-159.5)-140.0,0.0)
					var dy := maxf(absf(py-63.5)-44.0,0.0)
					var dist := Vector2(dx,dy).length()
					if dist <= 19.0:
						plaque_image.set_pixel(px,py,Color("#38235e").lerp(Color("#6845a0"),1.0-float(py)/128.0) if dist < 14.0 and px > 5 and px < 314 and py > 5 and py < 122 else Color("#d9ad50"))
			plaque.texture = ImageTexture.create_from_image(plaque_image)
			plaque.pixel_size = 0.010
			plaque.billboard = BaseMaterial3D.BILLBOARD_ENABLED
			plaque.position = Vector3(x,2.9,z-0.04)
			add_child(plaque)
			add_child(label)
			station_labels.append(label)
			var base := CylinderMesh.new()
			base.top_radius = 1.65
			base.bottom_radius = 1.82
			base.height = 0.48
			mesh_at(base,Vector3(x,0.32,z),gold)
			var top := CylinderMesh.new()
			top.top_radius = 1.48
			top.bottom_radius = 1.65
			top.height = 0.48
			station_tops.append(mesh_at(top,Vector3(x,0.80,z),purple))
			var jewel := material(Color("#fff0a0"),0.25)
			var icon_type: int = int(i / 10.0) % 5
			if icon_type == 0:
				var page := BoxMesh.new()
				page.size = Vector3(0.65,0.20,0.95)
				mesh_at(page,Vector3(x-0.34,1.22,z),jewel).rotation.z = -0.15
				mesh_at(page,Vector3(x+0.34,1.22,z),jewel).rotation.z = 0.15
			elif icon_type == 1:
				var pencil := CylinderMesh.new()
				pencil.top_radius = 0.15
				pencil.bottom_radius = 0.15
				pencil.height = 1.45
				mesh_at(pencil,Vector3(x,1.65,z),gold).rotation.z = -0.6
			elif icon_type == 2:
				var ring := TorusMesh.new()
				ring.inner_radius = 0.32
				ring.outer_radius = 0.62
				mesh_at(ring,Vector3(x,1.65,z),gold).rotation.x = PI/2
			elif icon_type == 3:
				ball(Vector3(x,1.48,z),Vector3(1.5,1.05,0.95),material(Color("#69d4e8")))
			else:
				var book := BoxMesh.new()
				book.size = Vector3(1.2,0.32,0.88)
				mesh_at(book,Vector3(x,1.22,z),jewel)
	var bark := material(Color("#62432c"))
	var leaves := [material(Color("#338a58")),material(Color("#60b94e")),material(Color("#94d65b"))]
	for i in range(10):
		var z := rng.randf_range(-92,5)
		var x: float = path_x(z)+ (1 if i%2==0 else -1)*rng.randf_range(4,17)
		var real_tree: Node3D = null
		if real_tree != null:
			plants.append(real_tree)
			plant_origins.append(real_tree.rotation)
			continue
		var trunk := CylinderMesh.new()
		trunk.top_radius = 0.12
		trunk.bottom_radius = 0.3
		trunk.height = 3.0
		mesh_at(trunk,Vector3(x,1.5,z),bark)
		for j in range(5):
			var a := float(j)*2.399
			var radius := rng.randf_range(0.25,1.3)
			var crown := ball(Vector3(x+cos(a)*radius,3.1+rng.randf_range(0,2.2),z+sin(a)*radius),Vector3(2.1,2.3,2.0),leaves[j%3])
			crowns.append(crown)
			crown_origins.append(crown.position)
	var flower_colors := [material(Color("#ff8ab3")),material(Color("#ffe16b")),material(Color("#e8b7ff"))]
	for i in range(12):
		var z := rng.randf_range(-92,3)
		var x: float = path_x(z) + (1 if i%2==0 else -1)*rng.randf_range(3.0,10.0)
		ball(Vector3(x,0.18,z),Vector3(0.65,0.4,0.65),leaves[i%3])
		for j in range(5):
			var angle: float = j*TAU/5
			ball(Vector3(x+cos(angle)*0.13,0.43,z+sin(angle)*0.13),Vector3(0.22,0.13,0.22),flower_colors[i%3])
		ball(Vector3(x,0.48,z),Vector3(0.15,0.15,0.15),gold)
	var hills := [material(Color("#438c75")),material(Color("#68a990")),material(Color("#83b5a8"))]
	for i in range(10):
		ball(Vector3((-1 if i%2==0 else 1)*22,-2,-float(i)*8-12),Vector3(24,24+rng.randf_range(0,10),24),hills[i%3])
	var cloud := material(Color("#fff9ef"))
	cloud.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	for i in range(6):
		for j in range(4):
			ball(Vector3(-22+i*9+j*1.7,14+sin(j)*1.1,-38-i*4),Vector3(5,3.2,3),cloud)
	var wall := material(Color("#ffe2aa"))
	var roof := material(Color("#dc7964"))
	for i in range(3):
		var z: float = -9-i*12
		var x: float = path_x(z)-7
		var house := BoxMesh.new()
		house.size = Vector3(3,2.5,3)
		mesh_at(house,Vector3(x,1.25,z),wall)
		var cap := CylinderMesh.new()
		cap.top_radius = 0
		cap.bottom_radius = 2.5
		cap.height = 1.8
		cap.radial_segments = 4
		mesh_at(cap,Vector3(x,3.4,z),roof).rotation.y = PI/4
		var door := BoxMesh.new()
		door.size = Vector3(0.8,1.4,0.15)
		mesh_at(door,Vector3(x,0.7,z+1.5),bark)
		var glass := material(Color("#65b9d8"),0.3)
		for side in [-1,1]:
			var frame := BoxMesh.new()
			frame.size = Vector3(0.68,0.78,0.16)
			mesh_at(frame,Vector3(x+side*0.95,1.55,z+1.52),bark)
			var pane := BoxMesh.new()
			pane.size = Vector3(0.48,0.58,0.18)
			mesh_at(pane,Vector3(x+side*0.95,1.55,z+1.61),glass)
		var chimney := BoxMesh.new()
		chimney.size = Vector3(0.48,1.3,0.48)
		mesh_at(chimney,Vector3(x+0.85,3.7,z),bark)
	var rock := material(Color("#69746d"))
	for i in range(8):
		ball(Vector3(8+rng.randf_range(-2,2),rng.randf_range(0,6),-16+rng.randf_range(-2,2)),Vector3(5,6,5),rock)
	var blue := material(Color("#55cce8"),0.2)
	var flow := Shader.new()
	flow.code = """shader_type spatial;
render_mode cull_disabled;
void fragment(){
	float streak = sin(UV.x*12.0 + sin(UV.y*4.0+TIME*0.7)*1.4);
	float ripple = sin(UV.y*16.0+TIME*2.0+UV.x*5.0);
	ALBEDO = mix(vec3(0.05,0.48,0.57),vec3(0.22,0.72,0.73),smoothstep(-0.4,0.9,streak*0.65+ripple*0.35));
	ROUGHNESS = 0.22;
	SPECULAR = 0.7;
}
"""
	var flowing := ShaderMaterial.new()
	flowing.shader = flow
	var river := SurfaceTool.new()
	river.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in range(50):
		var z0 := 4.0-float(k)*2.0
		var z1 := z0-2.0
		var x0 := path_x(z0)+8.5+sin(z0*0.08)*1.2
		var x1 := path_x(z1)+8.5+sin(z1*0.08)*1.2
		var a := Vector3(x0-1.8,0.02,z0)
		var b := Vector3(x0+1.8,0.02,z0)
		var c := Vector3(x1-1.8,0.02,z1)
		var d := Vector3(x1+1.8,0.02,z1)
		var vertices := [a,b,c,b,d,c]
		var uvs := [Vector2(0,k*0.2),Vector2(1,k*0.2),Vector2(0,(k+1)*0.2),Vector2(1,k*0.2),Vector2(1,(k+1)*0.2),Vector2(0,(k+1)*0.2)]
		for v in range(6):
			river.set_normal(Vector3.UP)
			river.set_uv(uvs[v])
			river.add_vertex(vertices[v])
	mesh_at(river.commit(),Vector3.ZERO,flowing)
	var timber := material(Color("#93603c"))
	var rail := material(Color("#66432c"))
	for bz in [-25.0,-62.0]:
		var bx := path_x(bz)+8.5+sin(bz*0.08)*1.2
		var deck := BoxMesh.new()
		deck.size = Vector3(5.0,0.22,1.8)
		mesh_at(deck,Vector3(bx,0.38,bz),timber)
		for side in [-1,1]:
			var beam := BoxMesh.new()
			beam.size = Vector3(5.0,0.12,0.12)
			mesh_at(beam,Vector3(bx,1.05,bz+side*0.8),rail)
			for end in [-1,1]:
				var post := BoxMesh.new()
				post.size = Vector3(0.16,0.8,0.16)
				mesh_at(post,Vector3(bx+end*2.3,0.72,bz+side*0.8),rail)
	var fall := QuadMesh.new()
	fall.size = Vector2(2.3,6.5)
	mesh_at(fall,Vector3(6.8,3.25,-12.8),flowing)
	var pool := PlaneMesh.new()
	pool.size = Vector2(6,5)
	mesh_at(pool,Vector3(6.8,0.16,-11),flowing)
	for i in range(12):
		var drop := ball(Vector3(6.8+rng.randf_range(-0.8,0.8),rng.randf_range(0,7),-12.7),Vector3(0.15,0.8,0.15),blue)
		water.append(drop)
	ball(Vector3(6.8,0,-12),Vector3(7,0.25,5),blue)
	if camera == null:
		camera = Camera3D.new()
		add_child(camera)
	camera.current = true
	camera.far = 65.0
	camera.near = 0.1
	camera.fov = 70.0
	update_camera()
	camera.make_current()
	setup_lessons()
	if OS.has_feature("web"):
		var requested := int(str(JavaScriptBridge.eval("new URLSearchParams(location.search).get('station') || '-1'", true)))
		if requested >= 0 and requested < station_positions.size():
			target_travel = clampf(-station_positions[requested].z-4.0,0.0,85.0)
	print("WORLD_LANDSCAPE_READY")
func update_camera():
	camera.position = Vector3(path_x(-travel)*0.4,7,5-travel)
	camera.look_at(Vector3(path_x(-travel-12)*0.4,0,-travel-12), Vector3.UP)
func _unhandled_input(event):
	if event is InputEventScreenTouch:
		if event.pressed:
			touch_start = event.position
			touch_moved = false
		elif not touch_moved:
			select_station(event.position)
	elif event is InputEventScreenDrag:
		if event.position.distance_to(touch_start) > 12:
			touch_moved = true
		target_travel = clampf(target_travel+event.relative.y*0.035,0,85)
		update_camera()
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_LEFT:
			select_station(event.position)
		if event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			target_travel = minf(85,target_travel+2)
		elif event.button_index == MOUSE_BUTTON_WHEEL_UP:
			target_travel = maxf(0,target_travel-2)
		update_camera()
func _process(delta):
	elapsed += delta
	if absf(travel-target_travel) > 0.005:
		travel = lerpf(travel,target_travel,minf(delta*7.0,1.0))
		update_camera()
	for i in range(crowns.size()):
		crowns[i].position = crown_origins[i] + Vector3(sin(elapsed*1.6+crown_origins[i].z*0.3)*0.09,0,cos(elapsed*1.2+i*0.2)*0.04)
	for i in range(plants.size()):
		plants[i].rotation.z = plant_origins[i].z + sin(elapsed*1.5+i)*0.012
	for drop in water:
		drop.position.y -= delta*5
		if drop.position.y < 0:
			drop.position.y = 7

func select_station(pos: Vector2):
	if lesson_layer.visible:
		return
	var best := 85.0
	var chosen := -1
	for i in range(station_positions.size()):
		var p := station_positions[i]
		if camera.is_position_behind(p):
			continue
		var distance := camera.unproject_position(p).distance_to(pos)
		if distance < best:
			best = distance
			chosen = i
	if chosen >= 0:
		open_lesson(chosen)
func setup_lessons():
	var layer := CanvasLayer.new()
	add_child(layer)
	lesson_layer = CanvasLayer.new()
	lesson_layer.layer = 5
	add_child(lesson_layer)
	lesson_layer.hide()
	lesson_panel = Panel.new()
	lesson_layer.add_child(lesson_panel)
	lesson_layer.hide()
	lesson_panel.set_anchors_and_offsets_preset(Control.PRESET_TOP_LEFT)
	lesson_panel.custom_minimum_size = Vector2(minf(460,get_viewport().get_visible_rect().size.x*0.88),0)
	lesson_panel.size = Vector2(1,1)
	var style := StyleBoxFlat.new()
	style.bg_color = Color("#30205c")
	style.set_corner_radius_all(20)
	style.content_margin_left = 18
	style.content_margin_right = 18
	style.content_margin_top = 18
	style.content_margin_bottom = 18
	lesson_panel.add_theme_stylebox_override("panel",style)
	var scroll := ScrollContainer.new()
	lesson_panel.add_child(scroll)
	scroll.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	scroll.offset_left = 16
	scroll.offset_right = -16
	scroll.offset_top = 16
	scroll.offset_bottom = -16
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	var column := VBoxContainer.new()
	column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	column.add_theme_constant_override("separation",12)
	scroll.add_child(column)
	lesson_title = Label.new()
	lesson_title.add_theme_font_size_override("font_size",23)
	lesson_title.add_theme_font_size_override("font_size",22)
	lesson_title.custom_minimum_size.x = minf(360,get_viewport().get_visible_rect().size.x-80)
	lesson_title.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	column.add_child(lesson_title)
	for i in range(3):
		var button := Button.new()
		button.custom_minimum_size.y = 58
		button.add_theme_font_size_override("font_size",20)
		button.name = "Answer"+str(i)
		button.pressed.connect(check_answer.bind(i))
		column.add_child(button)
	lesson_feedback = Label.new()
	column.add_child(lesson_feedback)
	next_button = Button.new()
	next_button.text = "Continue"
	next_button.custom_minimum_size.y = 48
	next_button.pressed.connect(advance_question)
	column.add_child(next_button)
	xp_label = Label.new()
	layer.add_child(xp_label)
	xp_label.position = Vector2(16,24)
	if OS.has_feature("web"):
		var menu := VBoxContainer.new()
		layer.add_child(menu)
		menu.position = Vector2(16,62)
		var levels := HBoxContainer.new()
		menu.add_child(levels)
		var bounds := [0,12,32,52,72,92]
		var current := 0
		for k in range(5):
			if first_unit >= bounds[k]:
				current = k
			var button := Button.new()
			button.text = ["A1","A2","B1","B2","C1"][k]
			button.custom_minimum_size = Vector2(65,44)
			button.pressed.connect(select_level.bind(k))
			levels.add_child(button)
		section_picker = OptionButton.new()
		menu.add_child(section_picker)
		section_picker.custom_minimum_size = Vector2(340,48)
		section_picker.add_theme_font_size_override("font_size",20)
		populate_topics(current)
		section_picker.item_selected.connect(change_section)
	xp_label.add_theme_font_size_override("font_size",24)
	xp_label.add_theme_constant_override("outline_size",8)
	load_progress()
	refresh_progress()
	lesson_feedback.add_theme_font_size_override("font_size",20)
	var close := Button.new()
	close.text = "Back to adventure"
	close.pressed.connect(func(): lesson_layer.hide())
	column.add_child(close)
	lesson_layer.hide()
func open_lesson(i: int):
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.location.href='../index.html#adventure-lesson=" + str(first_unit + int(i / 5.0)) + "," + str(i % 5) + "'", true)
		return
	selected_station = i
	question_index = 0
	show_question()
	lesson_layer.show()
	call_deferred("center_lesson")
func show_question():
	var i := selected_station
	var item: Array = quiz_data[i][question_index]
	var q: String = item[0]
	var choices: Array = item.slice(1,4)
	lesson_title.text = ("Greetings" if i < 5 else "Family")+" • "+station_names[i]+" • "+str(question_index+1)+"/"+str(quiz_data[i].size())+"\n\n"+q
	var column := lesson_title.get_parent()
	for j in range(3):
		var button := column.get_node("Answer"+str(j)) as Button
		button.text = choices[(j+question_index)%3]
		button.disabled = false
	lesson_feedback.text = ""
	next_button.hide()
	lesson_panel.custom_minimum_size = Vector2.ZERO
	call_deferred("center_lesson")
func center_lesson():
	lesson_panel.set_anchors_and_offsets_preset(Control.PRESET_TOP_LEFT)
	var viewport_size := get_viewport().get_visible_rect().size
	lesson_panel.custom_minimum_size = Vector2.ZERO
	lesson_panel.size = Vector2(minf(460,viewport_size.x-32),minf(620,viewport_size.y-64))
	lesson_panel.position = (get_viewport().get_visible_rect().size-lesson_panel.size)*0.5
func check_answer(i: int):
	if (i+question_index)%3 != int(quiz_data[selected_station][question_index][4]):
		lesson_feedback.modulate = Color("#ff9b9b")
		lesson_feedback.text = "Try again!"
		return
	lesson_feedback.modulate = Color("#a9ffab")
	lesson_feedback.text = "Correct! Well done!"
	for j in range(3):
		(lesson_title.get_parent().get_node("Answer"+str(j)) as Button).disabled = true
	next_button.text = "Finish lesson" if question_index == quiz_data[selected_station].size()-1 else "Continue"
	next_button.show()
func advance_question():
	if question_index < quiz_data[selected_station].size()-1:
		question_index += 1
		show_question()
	else:
		if not completed.has(selected_station):
			completed.append(selected_station)
			xp += 30
			save_progress()
		refresh_progress()
		lesson_layer.hide()
func refresh_progress():
	xp_label.text = str(xp)+" XP  •  "+str(completed.size())+"/10"
	var recommended := -1
	for k in range(station_labels.size()):
		if not completed.has(k):
			recommended = k
			break
	for i in range(station_labels.size()):
		station_labels[i].text = ("★ " if completed.has(i) else "")+station_names[i]
		station_labels[i].modulate = Color("#a9ffab") if completed.has(i) else Color.WHITE
		if completed.has(i):
			station_tops[i].material_override = material(Color("#27b785"))
		elif i == recommended:
			station_tops[i].material_override = material(Color("#e8b74c"))
			station_labels[i].modulate = Color("#ffe39a")
func save_progress():
	var cfg := ConfigFile.new()
	cfg.set_value("progress","xp",xp)
	cfg.set_value("progress","completed",completed)
	cfg.save("user://prototype20.cfg")
func load_progress():
	if OS.has_feature("web"):
		var raw = JavaScriptBridge.eval("(()=>{try{return localStorage.getItem('easyEnglish')||'{}'}catch(e){return '{}'}})()", true)
		var state = JSON.parse_string(str(raw))
		if state is Dictionary:
			xp = int(state.get("xp",0))
			completed.clear()
			for i in range(station_names.size()):
				var key := str(first_unit + int(i / 5.0))+"-"+str(i % 5)
				if key in state.get("done",[]):
					completed.append(i)
		return
	var cfg := ConfigFile.new()
	if cfg.load("user://prototype20.cfg") == OK or cfg.load("user://prototype19.cfg") == OK:
		xp = int(cfg.get_value("progress","xp",0))
		completed.assign(cfg.get_value("progress","completed",[]))

func select_level(k: int):
	populate_topics(k)
	section_picker.show_popup()

func populate_topics(k: int):
	var bounds := [0,12,32,52,72,92]
	section_picker.clear()
	for u in range(bounds[k],bounds[k+1]):
		section_picker.add_item(str(u+1)+" • "+unit_names[u],u)
	section_picker.select(first_unit-int(bounds[k]) if first_unit >= bounds[k] and first_unit < bounds[k+1] else -1)

func change_section(index: int):
	var unit: int = mini(section_picker.get_item_id(index),90)
	JavaScriptBridge.eval("location.href=location.pathname+'?unit="+str(unit)+"'",true)
