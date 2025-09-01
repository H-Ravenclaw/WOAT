export interface DeviceData {
  productName?: string;
  name: string;
  uid: string;
  id: string;
  status: string;
}

export interface DeviceAttr {
  field: string;
  [key: string]: string;
}
