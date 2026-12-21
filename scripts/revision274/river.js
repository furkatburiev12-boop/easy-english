  // Different small river scenes alternate by topic; the blue river remains continuous.
  const riverUse274=(name,x,y,scale,animation='')=>'<g class="riverDetail274" transform="translate('+x+' '+y+')"><g'+(animation?' class="'+animation+'"':'')+'>'+part274(name,0,0,scale)+'</g></g>';
  a+=riverUse274('lily274',313,113,.78)+riverUse274('lily274',327,126,.65);
  a+=riverUse274('duck274',326,195,.78,'duckBob274');
  if(k===0||k===1)a+=riverUse274('duck274',334,215,.51,'duckBob274');
  a+=riverUse274('fish274',333,467,.75,'fishSwim274')+riverUse274('fish274',331,488,.57,'fishSwim274');
  a+=riverUse274('lily274',319,618,.74)+riverUse274('lily274',326,630,.53);
  a+=riverUse274(n%3===1?'boat274':'duck274',334,800,.86,'duckBob274');
  a+=riverUse274('fish274',328,906,.74,'fishSwim274');
  // Bridge is off the road and clear of the waterfalls; its ends sit on the river banks.
  if(n%2===0)a+=riverUse274('footbridge274',322,390,.90);
  else if(k!==4)a+=riverUse274('footbridge274',322,654,.90);
