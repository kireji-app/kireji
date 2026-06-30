const { cos, sin } = Math

return Matrix[4](
 cos(ANGLE), sin(ANGLE), 0, 0,
 -sin(ANGLE), cos(ANGLE), 0, 0,
 0, 0, 1, 0,
 0, 0, 0, 1
)