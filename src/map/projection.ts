import { CONTROL_POINTS } from '../config/mapCalibration'
import { createProjection } from '../geo/projection'

export const projection = createProjection(CONTROL_POINTS)
