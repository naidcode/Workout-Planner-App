class Workout {
  constructor(name, type, duration, intensity, level) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.type = type;
    this.duration = duration;
    this.intensity = intensity;
    this.level = level;
  }
}

class Command {
  execute() {}
  undo() {}
  redo() {}
}


class Strategybaterate {
  getbaserate(type) {
    const rate = { cardio: 8, flexibility: 7, strength: 9, weight: 12 };
    return rate[type];
  }

  getintensity(intens) {
    const intensity = { low: 0.8, medium: 1.0, high: 1.3 };
    return intensity[intens];
  }

  calculate(workout) {
    return workout.reduce((total, w) => {
      let type = this.getbaserate(w.type);
      let intensity = this.getintensity(w.intensity);
      return total + type * w.duration * intensity;
    }, 0);
  }
}

class StrategyAvgCalculate {
  getbaseRate(type) {
    const rate = { cardio: 8, flexibility: 7, strength: 9, weight: 12 };
    return rate[type];
  }

  getIntensity(intens) {
    const intensity = { low: 3, medium: 6, high: 9 };
    return intensity[intens];
  }

  calculate(workout) {
  if (!workout.length) return 0;
  const total = workout.reduce((acc, w) => {
    const type = this.getbaseRate(w.type) || 0;
    const intensity = this.getIntensity(w.intensity) || 0;
    const durationrate = (w.duration || 0) / 10;
    return acc + (type + durationrate + intensity) / 3;
  }, 0);
  return Number((total / workout.length).toFixed(1));
}

}

class Strategyrecommendation {
  calculate(workout) {
    let workouttime = workout.reduce((total, w) => {
      let recommend = this.getlevel(w.level);
      return total + recommend;
    }, 0);
    const avg = workouttime / workout.length;
    return Math.round(avg);
  }

  getlevel(type) {
    const recommendation = { beginner: 30, intermediate: 45, advanced: 60 };

    return recommendation[type];
  }
}

class Workoutmanager {
  #workout = [];
  #strategies = new Strategybaterate();
  #undoStack = [];
  #redoStack = [];

  constructor() {
    this.loadLocalStorage();
  }

  Addworkout(name, type, duration, intensity, level) {
    let work = new Workout(name, type, duration, intensity, level);
    this.#workout.push(work);
    this.saveLocalStorage()
    return work;
  }

  deleteWorkout(Id) {
    this.#workout = this.#workout.filter((f) => f.id !== Id);
    this.saveLocalStorage();
  }

  setStrategy(strategy) {
    this.#strategies = strategy;
  }

  getStrategy() {
    return this.#strategies;
  }

  StrateryFiltering(filter) {
    if (filter === "calories") {
      this.setStrategy( new Strategybaterate())
    } else if (filter === "score") {
       this.setStrategy(new StrategyAvgCalculate());
    } else if (filter === "timing") {
       this.setStrategy(new Strategyrecommendation());
    }

    return this.getStrategy();
  }

  getworkout() {
    return [...this.#workout];
  }

  executeCommand(cmd) {
    cmd.execute();
    this.#undoStack.push(cmd);
    this.#redoStack = [];
    this.saveLocalStorage();
  }

  undo() {
    if (this.#undoStack.length === 0) return;
    const cmd = this.#undoStack.pop();
    cmd.undo();
    this.#redoStack.push(cmd);
    this.saveLocalStorage();
  }

  redo() {
    if (this.#redoStack.length === 0) return;
    const cmd = this.#redoStack.pop();
    cmd.execute();
    this.#undoStack.push(cmd);
    this.saveLocalStorage();
  }

  addrestored(workout) {
    this.#workout.push(workout);
  }

  canundo() {
    return this.#undoStack.length > 0;
  }

  canredo() {
    return this.#redoStack.length > 0;
  }

  saveLocalStorage() {
    localStorage.setItem("workout", JSON.stringify(this.#workout));
  }

  loadLocalStorage() {
    let data = localStorage.getItem("workout");
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.#workout = parsed.map((obj) => {
          const t = new Workout(
            obj.name,
            obj.type,
            obj.duration,
            obj.intensity,
            obj.level
          );
          t.id = obj.id;
          return t;
        });
      } catch (error) {
        this.#workout = [];
      }
    }
  }
}

class AddworkoutCommand extends Command {
  constructor(manager, name, type, duration, intensity, level) {
    super();
    this.manager = manager;
    this.name = name;
    this.type = type;
    this.duration = duration;
    this.intensity = intensity;
    this.level = level;
    this.createdWorkout = null;
  }

  execute() {
    this.createdWorkout = this.manager.Addworkout(
      this.name,
      this.type,
      this.duration,
      this.intensity,
      this.level,
    );
  }

  undo() {
    if (this.createdWorkout) {
      this.manager.deleteWorkout(this.createdWorkout.id);
      this.createdWorkout = null
    }
  }
}

class DeleteworkoutCommand extends Command {
  constructor(manager, workoutId) {
    super()
    this.manager = manager;
    this.workoutId = workoutId;
    this.backup = null;
  }

  execute() {
    this.backup = this.manager
      .getworkout()
      .find(f => f.id === this.workoutId);
    this.manager.deleteWorkout(this.workoutId);
  }

  undo() {
    if (this.backup) {
      this.manager.addrestored(this.backup);
      this.backup = null;
    }
  }
}

class EditworkoutCommand extends Command {
  constructor(
    manager,
    workoutid, newName, newType, newDuration, newIntensity, newLevel
  ) {
    super();
    this.manager = manager;
    this.workoutid = workoutid;

    const workout = manager.getworkout().find(f => f.id === workoutid);

    this.oldName = workout.name;
    this.oldType = workout.type;
    this.oldDuration = workout.duration;
    this.oldIntensity = workout.intensity;
    this.oldLevel = workout.level;

    this.newName = newName;
    this.newType = newType;
    this.newDuration = newDuration;
    this.newIntensity = newIntensity;
    this.newLevel = newLevel;

  }

  execute() {
    const workout = this.manager.getworkout().find((f) => f.id === this.workoutid);
    if (!workout) return;
    workout.name = this.newName;
    workout.type = this.newType;
    workout.duration = this.newDuration;
    workout.intensity = this.newIntensity;
    workout.level = this.newLevel;
  }

  undo() {
    const workout = this.manager.getworkout().find((f) => f.id === this.workoutid);
    if (!workout) return;

    workout.name = this.oldName;
    workout.type = this.oldType;
    workout.duration = this.oldDuration;
    workout.intensity = this.oldIntensity;
    workout.level = this.oldLevel;
  }
}

class UIRenderer {
  constructor(manager) {
    this.manager = manager;
  }

  renderworkoutplannerList() {
    const workoutlist = document.getElementById("workoutmainList");
    const workout = this.manager.getworkout();

    workoutlist.innerHTML = workout.map(work => {
      return`
       <div class="workoutlist">
    <div class="workoutbox1">
      <h1>${work.name}</h1>
      <p>${(String(work.duration))} min</p>
       <p>${work.intensity}</p>
      <p class="badge-${work.level}">${work.level}</p>
    </div>
    <div class="workoutbox2">
      <h3 class="badge-${work.type}">${work.type}</h3>
      <button class="delete-Btn" data-id="${work.id}">
        <span class="material-icons deleteIcon">delete</span>
      </button>
      <button class="edit-Btn" data-id="${work.id}">
        <span class="material-icons editIcon">edit</span>
      </button>
    </div>
  </div>
        `;
    }).join('');
  }

  rendererfiltering(){
    let strategyTitle = document.getElementById("strategyvalue")
    let strategyh1 = document.getElementById("strategyh1")
    let strategypara = document.getElementById("strategypara");
    let strategy = this.manager.getStrategy();
    const result = strategy.calculate(this.manager.getworkout());

    if(strategy instanceof Strategybaterate){
      strategyh1.textContent = result;
      strategypara.textContent = `Total Calorie Burned`;
      strategyTitle.textContent = 'Workout Calculator (Calories)';
    } else if(strategy instanceof StrategyAvgCalculate){
     strategyh1.textContent = result
      strategypara.textContent = `Average Difficulty Score`;
       strategyTitle.textContent = 'Workout Calculator (Score)';
    } else if(strategy instanceof Strategyrecommendation){
     strategyh1.textContent = result
      strategypara.textContent = `Recommended Time Per Session`
      strategyTitle.textContent = 'Workout Calculator (Timing)';
    } else {
      strategyh1.textContent = result;
      strategypara.textContent = "";
      strategyTitle.textContent = "Workout Calculator";
    }

  }

  rendererupdateUndoRedo(){
    let undo = document.querySelector("[data-filter='undo']")
    let redo = document.querySelector("[data-filter='redo']")

    if(this.manager.canundo()){
      undo.classList.add("active")
      undo.disabled = false
    } else {
      undo.classList.remove("active")
      undo.disabled = true
    }
    
    if(this.manager.canredo()){
      redo.classList.add("active")
      redo.disabled = false
    } else{
      redo.classList.remove("active")
      redo.disabled = true
    }

  }

 renderAll() {
  this.renderworkoutplannerList();  
  this.rendererupdateUndoRedo();
  this.rendererfiltering();
}

}
class App {
  constructor() {
    this.manager = new Workoutmanager();
    this.renderer = new UIRenderer(this.manager)
    this.editworkoutId = null;
    this.renderer.renderAll()
    this.saveeventListener();
  }

  saveeventListener() {
    document.getElementById("darkMode").addEventListener("click", () => {
      let dark = document.querySelector(".darkIcon");
      let light = document.querySelector(".lightIcon");
      document.body.classList.toggle("dark");

      if (light.style.display === "block") {
        light.style.display = "none";
        dark.style.display = "block";
      } else {
        light.style.display = "block";
        dark.style.display = "none";
      }
    });

    document.getElementById("showWorkoutBtn").addEventListener("click", () => {
      let addworkout = document.querySelector(".box");

      if (addworkout.style.display === "block") {
        addworkout.style.display = "none";
      } else {
        addworkout.style.display = "block";
      }
    });

    document.getElementById("AddworkoutBtn").addEventListener("click" , ()=>{
      let input = document.getElementById("nameInput");
      let types = document.getElementById("typeselect");
      let number = document.getElementById("numberInput");
      let intens = document.getElementById("intensityselect");
      let levels = document.getElementById("levelselect");

      let name = input.value.trim();
      let type = types.value
      let duration = Number(number.value)
      let intensity = intens.value
      let level = levels.value;

      if(!name || duration <=0){
        alert('please fill the all boxes')
        return
      }

      if(this.editworkoutId){
        this.manager.executeCommand(
          new EditworkoutCommand(
            this.manager,
            this.editworkoutId,
            name,
            type,
            duration,
            intensity,
            level
          )
        );
        this.editworkoutId = null;
        document.getElementById("AddworkoutBtn").textContent = "Add Workout"
      } else{
        this.manager.executeCommand(
          new AddworkoutCommand(
            this.manager,
           name, type, duration, intensity, level
          )
        )
      }

      input.value = ""
      number.value = "";
        types.value = "selecttype";
      intens.value = "selectintensity";
      levels.value = "selectlevel";
      document.querySelector(".box").style.display = "none";
      this.renderer.renderAll()
    })

    document.getElementById("workoutmainList").addEventListener("click" , (e) => {
      const deleteBtn = e.target.closest(".delete-Btn")
      if(deleteBtn){
        let id = Number(deleteBtn.dataset.id)
        this.manager.executeCommand(
          new DeleteworkoutCommand(this.manager, id)
        )
       this.renderer.renderAll()
        return;
      }

     const edit = e.target.closest(".edit-Btn")
if(edit){
  let id = Number(edit.dataset.id)
  const work = this.manager.getworkout().find(t => t.id === id)
  if(!work) return;

  this.editworkoutId = id;

  document.getElementById("nameInput").value = work.name;
  document.getElementById("typeselect").value = work.type;
  document.getElementById("numberInput").value = work.duration;
  document.getElementById("intensityselect").value = work.intensity;
  document.getElementById("levelselect").value = work.level;

  document.querySelector(".box").style.display = "block";
  document.getElementById("AddworkoutBtn").textContent = "Save Changes";
  return;
}

    });

    document.querySelector("[data-filter='undo']").addEventListener("click" , ()=>{
      this.manager.undo();
      this.renderer.renderAll()
    });

    document.querySelector("[data-filter='redo']").addEventListener("click" , ()=>{
      this.manager.redo();
        this.renderer.renderAll()
    });

    document.querySelector(".mainfilter").addEventListener("click" , (e) => {
      const button = e.target.closest(".strafilter");
      if(!button)return;

      document.querySelectorAll(".strafilter").forEach(btn => {
        btn.classList.remove("active")
      })

      button.classList.add("active")
      let value = button.dataset.filter;

      if(value === "calories"){
        this.manager.setStrategy(new Strategybaterate())
      } else if(value === "score"){
        this.manager.setStrategy(new StrategyAvgCalculate())
      } else if (value === "timing"){
        this.manager.setStrategy( new Strategyrecommendation())
      }

         this.renderer.renderAll()
    })

  }
}

let app = new App();
