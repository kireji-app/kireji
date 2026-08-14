const instance = {
 part: Windows.superset[SUBJECT_INDEX]
}

instance.top = Number(RID_IN % 2000n)
RID_IN /= 2000n

instance.left = Number(RID_IN % 2000n)
RID_IN /= 2000n

instance.width = Number(RID_IN % 2000n)
RID_IN /= 2000n

instance.height = Number(RID_IN % 2000n)
RID_IN /= 2000n

return instance