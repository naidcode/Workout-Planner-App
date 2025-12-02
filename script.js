class Workout{
  constructor(name,type ,duration,intensity,level) {
    this.id = Date.now() + Math.random
    this.name = name
    this.type = type
    this.duration = duration
    this.intensity = intensity
    this.level = level
    this.strategy = strategy
  }
}

class Strategybaterate {
  getbaserate(type){
    const rate = {cardio:8,flexibility: 7, strength:9, weight: 12};
    return rate[type]
  };

  getintensity(intens){
    const intensity = {low:0.8,medium:1.0, high:1.3};
    return intensity[intens];
  }

  calculate(workout){
    return workout.reduce((total , w) =>{
      let type = this.getbaserate(w.type)
      let intensity = this.getintensity(w.intensity)
      return total + (type * w.duration *intensity)
    },0)
  }
}

class StrategyAvgCalculate{
  getbaseRate(type){
    const rate = {cardio:8,flexibility:7,strength:9,weight:12}
    return rate[type]
  }

  getIntensity(intens){
    const intensity = {low:3,medium:6,high:9}
    return intensity[intens]
  }

  calculate(workout){
    return workout.reduce((total , w)=>{
      let type = this.getbaseRate(w.type)
      let intensity = this.getIntensity(w.intensity)
      let durationrate = w.duration / 10;
      return total + (type + durationrate + intensity) / 3
    },0)
  }
}

class Strategyrecommendation{
  calculate(workout){
    let workouttime = workout.reduce((total,w)=>{
      let recommend = this.getlevel(w.level)
      return total + recommend;
    },0)
    const avg = workouttime / workout.length;
    return Math.round(avg);
  }

  getlevel(type){
    const recommendation = {beginner: 30,intermediate:45,advanced: 60}

    return recommendation[type]
  }
}

class Workoutmanager{
  #workout = []
  #strategies = new Strategybaterate()
}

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