import React,{useState} from "react";
import {Form,Input,Button,Space} from "antd";
import "./styles.css";

export default function DeliveryAddressForm({avoid=false}){
  const [saved,setSaved]=useState([]);
  return <section className="fn-lab"><Form layout="vertical" initialValues={{delivery:[{name:"",email:""}]}} onFinish={v=>setSaved(v.delivery)}>
    <Form.List name="delivery">{(fields,{add,remove})=><>
      {fields.map((f,i)=><fieldset key={f.key} style={{padding:avoid?3:12,marginBottom:avoid?1:18}}>
        <legend>收件地址 {i+1}</legend>
        <Form.Item name={[f.name,"name"]} label="收件人" rules={[{required:true,whitespace:true,message:"请填写收件人"}]}><Input/></Form.Item>
        <Form.Item name={[f.name,"email"]} label="邮箱" rules={[{required:true,message:"请填写邮箱"},{type:"email",message:"请填写有效邮箱"}]}><Input type="email"/></Form.Item>
        {fields.length>1 && <Button onClick={()=>remove(f.name)}>移除地址 {i+1}</Button>}
      </fieldset>)}
      <Space wrap><Button onClick={()=>add({name:"",email:""})}>增加地址</Button><Button type="primary" htmlType="submit">保存交付信息</Button></Space>
    </>}</Form.List>
  </Form><output>{saved.map(x=>x.name+" · "+x.email).join(" / ")}</output></section>
}
