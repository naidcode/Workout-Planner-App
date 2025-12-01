class App{
  constructor() {
    this.saveeventListener()
  }

  saveeventListener(){
    document.getElementById("darkMode").addEventListener("click" , ()=> {
      let dark = document.querySelector(".darkIcon")
      let light = document.querySelector(".lightIcon")
      document.body.classList.toggle('dark')

      if(light.style.display === "block"){
        light.style.display = "none"
        dark.style.display = "block"
      } else{
        light.style.display = "block"
        dark.style.display = "none"
      }
    })

    document.getElementById("showWorkoutBtn").addEventListener("click" , ()=>{
      let addworkout = document.querySelector(".box");

      if(addworkout.style.display === "block"){
        addworkout.style.display = "none"
      } else{
        addworkout.style.display = "block"
      }
    })
  }
}

let app = new App();