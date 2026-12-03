import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  return (
    <>
      <h1>THIS IS A SIMPLE REACT APP</h1>
      <productcard name="KARNIKA" />
    </>
  )
}

export default App

//TASK 
//CREATE A REUSABLE COMPONENT:
//PASS NAME,AGE,IMAGE,STOCKSTATUS
//AND TEHN SEND THESE AS PROPS TO PRODUCTCARD
//SHOW IT THERE