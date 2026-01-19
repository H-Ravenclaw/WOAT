class DeviceController {
  device: string = "A0001"
}

class Chart {
  #device_ = ""
  private d = ""
  constructor () {
    this.#device_ = "A0001"
  }
}

const c = new Chart()
c.#device_
