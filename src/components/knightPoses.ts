// Crop origins and joint boundaries are in pixels of the supplied turnaround sheet.
const poses = {
  front: {
    x: 52, y: 92, width: 166,
    chin: 'M30 134 Q32 154 50 158 Q86 165 117 156 Q130 152 131 135',
    feet: 'M60 260 Q80 246 90 223 Q100 247 127 260 L132 302 H57Z',
    split: 94, eyeLine: 123,
    eyes: [[54,123,16,17], [107,122,16,17]],
    cameraX: 91, cameraWidth: 1
  },
  quarter: {
    x: 211, y: 83, width: 166,
    chin: 'M28 132 Q30 157 60 166 Q94 176 124 164 Q142 157 144 139',
    feet: 'M64 261 Q96 246 115 220 Q117 240 119 256 L123 302 H62Z',
    split: 96, eyeLine: 127,
    eyes: [[95,127,15,19], [138,126,9,18]],
    cameraX: 110, cameraWidth: 0.86
  },
  profile: {
    x: 353, y: 81, width: 166,
    chin: 'M29 134 Q31 156 55 162 Q91 171 121 163 Q140 159 141 141',
    feet: 'M73 263 Q79 248 84 238 Q92 253 100 272 L104 302 H72Z',
    split: 113, eyeLine: 131,
    eyes: [[121,131,14,19]],
    cameraX: 133, cameraWidth: 0.53
  },
  back: {
    x: 496, y: 85, width: 178,
    chin: 'M49 132 Q47 155 68 160 Q87 165 103 161 L116 150 Q122 150 127 153 L144 139',
    feet: 'M61 275 Q79 264 89 250 Q100 265 127 274 L129 302 H60Z',
    split: 95, eyeLine: 123,
    eyes: [],
    cameraX: 101, cameraWidth: 0.83
  }
}

export const turns = ['front', 'quarter', 'profile', 'back', 'back', 'back', 'profile', 'quarter'] as const
export const poseAt = (facing: number) => poses[turns[facing]]
