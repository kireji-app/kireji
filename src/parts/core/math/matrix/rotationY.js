const { cos, sin } = Math

return Matrix[4](
 cos(ANGLE), 0, -sin(ANGLE), 0,
 0, 1, 0, 0,
 sin(ANGLE), 0, cos(ANGLE), 0,
 0, 0, 0, 1
)