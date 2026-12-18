document.getElementById("exo1_exec").addEventListener("click", exec);
document.getElementById("exo1_reload").addEventListener("click", reload);

function exec(event)
{
	document.getElementById(event.target.id).disabled = true;
}

function reload(event)
{
	let exo = event.target.id.split("_", 2)[0];

	document.getElementById(exo + "_logs").innerHTML = "";
	document.getElementById(exo + "_exec").disabled = false;
	document.getElementById(exo + "_progress").value = 0;
	document.getElementById(exo + "_toUpdate").innerHTML = "";
}
