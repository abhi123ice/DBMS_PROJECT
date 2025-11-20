export default class Message {
  type: number
  message: string
  username: string
  fileName?: string
  fileData?: string
  fileSize?: number

  constructor(
    type: number,
    message: string,
    username: string,
    fileName?: string,
    fileData?: string,
    fileSize?: number
  ) {
    this.type = type
    this.message = message
    this.username = username
    this.fileName = fileName
    this.fileData = fileData
    this.fileSize = fileSize
  }
}
