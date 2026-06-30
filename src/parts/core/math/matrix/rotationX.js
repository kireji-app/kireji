const { cos, sin } = Math

return Matrix[4](
 1, 0, 0, 0,
 0, cos(ANGLE), sin(ANGLE), 0,
 0, -sin(ANGLE), cos(ANGLE), 0,
 0, 0, 0, 1
)