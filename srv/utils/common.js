
// This function is used to validate field
function validateField(value) {
	// Check if the value is neither undefined, null, nor an empty string
	if (value !== undefined && value !== null && value !== '') {
		return true; // Value is valid
	} else {
		return false; // Value is invalid
	}
}

let result;

// Function for Audit log
async function createAuditLog(ENTTY, FKYID, SVNAM, VIEW, PAYLD,tx) {
    // Procedure for inserting records
    result = await tx.run(`CALL prCreateAuditLog(?,?,?,?,?)`,[
        ENTTY,       // Entity
	    FKYID,              // Foreign key id
	    SVNAM,       // Service Name
	    VIEW,        // View
	    JSON.stringify(PAYLD) // Payload
    ]);
	return;
}

// Function to create Summary
let createSummary = async(object, tx) => {
    //preparing callable statement Procedure call to create Summary
    result = await tx.run(`CALL prCreateSummary(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
        validateField(object.HARID) === true ? object.HARID : null, // Unique id OF RSK_T_HARCM Table 

		validateField(object.OPRID) === true ? object.OPRID : null, // Operational Risk Registration ID(OPR_T_OPRDT)

		validateField(object.JSAID) === true ? object.JSAID : null, // Unique id OF RSK_T_HARCM Table 

		validateField(object.PK_BSCID) === true ? object.PK_BSCID : null, // Basic ID Primary Key

		validateField(object.DOCID) === true ? object.DOCID : null, // Attachment ID

		object.TABNM || '', // Tab Updated Name
		object.DESCR || '', // Updated Details/ Description

		validateField(object.SUBDT) === true ? object.SUBDT : null, // Updated Details/ Description

		validateField(object.SUBTM) === true ? object.SUBTM : null, // Updated Details/ Description

		object.TABAR || '', // Tab Updated Name - Arabic
		object.DESAR || '', // Updated Details/ Description - Arabic

		validateField(object.MOCPK) === true ? object.MOCPK : null, // Unique id OF RSK_T_HARCM Table 

		validateField(object.NOTES) === true ?  object.NOTES : null, // Unique id OF RSK_T_HARCM Table 

		validateField(object.HZLID) === true ? object.HZLID : null, // Unique id OF Hazard Library Table 
		
		validateField(object.PRTID) === true ? object.PRTID : null // Unique id OF Hazard Library Table 
		
    ]);

    return result.OSMRID; //Returnn Summary ID
}

// Function for Error Handling
async function dbErrorLog(obj,tx){
	result = await tx.run(`CALL prCreateErrorHandling(?,?,?,?,?)`, [
		validateField(obj.ApplicationName),         // Error Text
		validateField(obj.ServiceName),             // Payload          
		validateField(JSON.stringify(obj.Payload)), // Application Name 
		validateField(obj.ErrorText),               // View Name
		validateField('DB')                         // Service Name
	]);
}

// Function for Fecthing JSA number
let getJSANo = async(JSAID,tx)=>{
	// variable declaration
    let query,rs,JSANO;

	query = ' SELECT JSANO FROM "ARBDR"."RSM_T_JSADT" WHERE JSAID = ? AND ISDEL = \'0\' ';
    rs = await tx.run(query, JSAID );
    if (rs.length !== 0) {
        JSANO = rs[0].JSANO;
    }

	return JSANO;
}

module.exports = {
	createAuditLog,
	createSummary,
	dbErrorLog,
	getJSANo
}