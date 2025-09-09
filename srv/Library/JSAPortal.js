//Importing @sap/cds Library engine
const cds = require('@sap/cds');

//Importing utils/common library methods 
const {createAuditLog,createSummary,dbErrorLog,getJSANo} = require('../utils/common');
const constant = require('../utils/constant')

let result,tx,oInput;
module.exports = cds.service.impl(function(){

    // Function for Create/Update JSA Details (CreateUpdateJSADetails)
    this.on("crjsarkw3vvuapn6", async(req) =>{
        
        try{
            let returnObj;
            let query, rs, folderpath, filename, Year = '', AttachmentPath = '', Month = '';
            let DULFG, ISAVE, LOCAT, RKREG, ISCOMBINE, count, OJSAID, ODRFNO, OJSPID, OJPZID,JSANO = '';
            let resultJSATaskSteps, resultJSAPotentialHazard, resultJSAControlMeasurePreventions, resultJSAControlMeasureMitigations;
            payload = req.data;
            oInput = JSON.parse(payload.D4OXYPALUYAIDNSO);

            const oJSADetails    = oInput.JSADetails;       // JSA Details
    		const aJSATeam       = oInput.JSATeam;          // JSA Team
    		const aJSACombine    = oInput.JSACombine;       // JSA Combine
    		const aJSATaskStep   = oInput.JSATaskStep;      // Task Step 

            tx = cds.transaction(req); // conn.connection

            //Checking Case is duplicated or not
            //in case case duplication JSAID will be always not equals to zero
            if(oJSADetails.JSAID !== 0){
                query = ' SELECT DULFG,ISAVE,LOCAT,RKREG FROM RSM_T_JSADT WHERE JSAID = ? AND ISDEL = \'0\' ';
                rs = await tx.run(query, oJSADetails.JSAID );
                if (rs.length !== 0) {
                    DULFG = rs[0].DULFG;
                    ISAVE = rs[0].ISAVE;
                    LOCAT = rs[0].LOCAT;
                    RKREG = rs[0].RKREG;
                }
                
                // rs.length = 0; // making result set null
                // query to check if record present in table or not with save 1
    	        query = 'SELECT COUNT(JSAID) as CNT FROM RSM_T_JSADT WHERE JSAID = ? AND ISAVE = 1 AND ISDEL = \'0\' ';    
                rs = await tx.run(query, oJSADetails.JSAID );
    		    if (rs.length !== 0) {
    			    count = rs[0].CNT; 	        // count
    		    }
            }

            ISCOMBINE = oJSADetails.CMJSA; // TO check JSA is combine or not
            
            // Procedure for inserting records in JSA Details table
            result = await tx.run(`CALL prCreateUpdateJSADetails(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,[
                oJSADetails.JSAID,      // JSAID (unique id)
                oJSADetails.IDATE,       //  Date
                oJSADetails.TPACT,       //  Top Activity/Title 
                oJSADetails.SBTIT,       //  JAS Name
                oJSADetails.LOCAT,       //  Location
                oJSADetails.RKREG,       //  Risk Register #
                oJSADetails.CMJSA,       //  Combine JSA?             
                0,       //  Draft or Submit Flag (Draft - 1 , Submit - 0)
                oJSADetails.RJNOT,       //  Rejected Notes
                oJSADetails.DRFTT,       //  Draft Title
                oJSADetails.SUBDT !== undefined && oJSADetails.SUBDT !== null && oJSADetails.SUBDT !== '' ? oJSADetails.SUBDT : null, //  Browser Date
                oJSADetails.SUBTM,      // Browser Time
                oJSADetails.OPRID,      // Operatinal risk id
                count,                  // Count
                oInput.TMFLG,            // Team flag 
            ]);
            OJSAID     = result.OJSAID;               // Out Parameter  
            ODRFNO     = result.ODRFNO;              // Draft Number 
            
            // JSA AD team
            if(Array.isArray(aJSATeam)){
    		    if(DULFG === 1){
    			    rs = await tx.run(`CALL prDeleteJSATeamDetailsForDuplicate(?)`,[oJSADetails.JSAID]);
    			}
    			
    			if(ISAVE === 1 && LOCAT !== oJSADetails.LOCAT){
    			    rs = await tx.run(`CALL prDeleteJSATeamDetailsForDuplicate(?)`,[oJSADetails.JSAID]);
    			}
    		       
    		    for(let i = 0; i < aJSATeam.length; i++){

                    // Procedure for insering data in JSA Team table        
                    result = await tx.run(`CALL prCreateUpdateJSATeam(?,?,?,?)`,[
                        aJSATeam[i].JTMID,      // JSAID (unique id)
                        OJSAID,                 //  Foreign Key
                        aJSATeam[i].JSEID,      //  Top Activity/Title 
                        aJSATeam[i].AUTBY !== null && aJSATeam[i].AUTBY !== undefined && aJSATeam[i].AUTBY !== '' ? aJSATeam[i].AUTBY : null       //  JAS Name
                    ]);
    		    }
    		}

            // JSA Combine Team
            if(ISCOMBINE === '0'){

                if(Array.isArray(aJSACombine)){
                    if(DULFG === 1){
                        rs = await tx.run(`CALL prDeleteJSACombineTeamDetailsForDuplicate(?)`,[oJSADetails.JSAID]);
                    }
                       
                    for(let j = 0; j < aJSACombine.length;j++){
                        // Procedure for inserting records in JSA Combine Details table
                        result = await tx.run(`CALL prCreateUpdateJSACombine(?,?,?,?,?,?,?,?,?,?)`,[
                            aJSACombine[j].JCMID,       // unique id
                            OJSAID,                     // Foreign Key
                            aJSACombine[j].JROLE,       // Role
                            aJSACombine[j].EMPID,       // Employee Id
                            aJSACombine[j].EMPNM,       // Name
                            aJSACombine[j].POSIT,       // Position
                            aJSACombine[j].COMPY,       // Company
                            aJSACombine[j].ESIGN !== null && aJSACombine[j].ESIGN !== undefined && aJSACombine[j].ESIGN !== '' ? aJSACombine[j].ESIGN : null, // Signature
                            aJSACombine[j].AUTBY !== null && aJSACombine[j].AUTBY !== undefined && aJSACombine[j].AUTBY !== '' ? aJSACombine[j].AUTBY : null, // 'Authorized By'
                            aJSACombine[j].EMAIL        // 'External user Email'
                        ]);
                    }
                }
	        }

            //When HARC id changed
            if(RKREG !== oJSADetails.RKREG){
                rs = await tx.run(`CALL prDeleteActivityStepsProcessForHARCidChenge(?)`,[oJSADetails.JSAID]); 
            }

            if(Array.isArray(aJSATaskStep)){
                for(let k = 0; k < aJSATaskStep.length;k++){
                    // Procedure for inserting records in JSA Details table
                    resultJSATaskSteps = await tx.run(`CALL prCreateUpdateJSATaskSteps(?,?,?,?,?,?)`,[
                        aJSATaskStep[k].JSPID,           // unique id
                        OJSAID,                          // Foreign Key
                        aJSATaskStep[k].DESTP,           // Description of Task Steps (work sequence)
                        aJSATaskStep[k].POHAZ,           // Potential Hazards
                        aJSATaskStep[k].STEPS !== null && aJSATaskStep[k].STEPS !== '' && aJSATaskStep[k].STEPS !== undefined ? aJSATaskStep[k].STEPS : null,// Potential Hazards
                    ]);                    
                    OJSPID   = resultJSATaskSteps.OJSPID;
                    
                    for(let l = 0; l < aJSATaskStep[k].JSAPotentialHazard.length; l++){
                        // Procedure for insering data in JSAPotentialHazards 
                        resultJSAPotentialHazard = await tx.run(`CALL prCreateUpdateJSAPotentialHazards(?,?,?,?,?)`,[
                            aJSATaskStep[k].JSAPotentialHazard[l].JPZID, //Primary ID',
                            OJSAID, //'Forgine key'
                            OJSPID, //'Forgine key'
                            aJSATaskStep[k].JSAPotentialHazard[l].POHZD //'Potential Hazards'
                        ]);  
                        OJPZID = resultJSAPotentialHazard.OJPZID;
                    }
                    
                    for(let m = 0; m < aJSATaskStep[k].JSAControlMeasurePreventions.length; m++){
                        // Procedure for insering data in JSAControlMeasuresPreventions
                        resultJSAControlMeasurePreventions = await tx.run(`CALL prCreateUpdateJSAControlMeasuresPreventions(?,?,?,?)`,[
                            aJSATaskStep[k].JSAControlMeasurePreventions[m].JPTID, //Primary ID',
                            OJSAID, //'Forgine key'
                            OJSPID, //'Forgine key'
                            aJSATaskStep[k].JSAControlMeasurePreventions[m].PREMS //'Current and planned prevention measures to reduce likelihood'
                        ]);
                    }
                    
                    for(let n = 0; n < aJSATaskStep[k].JSAControlMeasureMitigations.length; n++){
                        // Procedure for insering data in JSAControlMeasuresMitigations
                        resultJSAControlMeasureMitigations = await tx.run(`CALL prCreateUpdateJSAControlMeasuresMitigations(?,?,?,?)`,[
                            aJSATaskStep[k].JSAControlMeasureMitigations[n].JMTID, //Primary ID',
                            OJSAID, //'Forgine key'
                            OJSPID, //'Forgine key'
                            aJSATaskStep[k].JSAControlMeasureMitigations[n].MITMS //'Current and planned prevention measures to reduce likelihood
                        ]);  
                    }
                }
            }

            JSANO = await getJSANo(OJSAID, tx);

            //Logic for Updating the Attachment Folder Path
    		if (oJSADetails.JSAID === 0) {
                rs = [];
                //Logic To Fetch Attachment Path Using Created Date of the HARC
                query = ' SELECT YEAR(CRTDT) AS YEAR, MONTH(CRTDT) AS MONTH FROM "RSM_T_JSADT" WHERE JSAID = ? ';
                rs = await tx.run(query, OJSAID );
                if (rs.length !== 0) {
                    Year = rs[0].YEAR;
                    Month = rs[0].MONTH;
                }
                folderpath = Year + "/";
                filename = "JSA_" + OJSAID.toString();

                // Need CPI so will do it later
    			// libCommon.createCMISFolder(folderpath, filename);

    			//Procedure for updating the Attachment Path
                result = await tx.run(`CALL prUpdateJSAAttachmentFolderPath(?,?)`,[
                    OJSAID,                     // JSA ID
    			    folderpath + filename     // Folder Path
                ]);
    		} 

            // will do it later
            // query = 'UPDATE RSM_T_JSADT SET DULFG = NULL WHERE JSAID = ?';
    		// pstmt1 = conn.prepareStatement(query);
    		// pstmt1.setBigInt(1, OJSAID);
    	    // pstmt1.executeUpdate();

            // Audit log
            await createAuditLog('CreateUpdateJSADetails',OJSAID.toString(),'ARBDR/RSM/Library/createUpdateJSAPortal','JSA Portal',oInput,tx); 
            
            

            //Summary Payload
        	oSummary = {
    		    JSAID: OJSAID.toString(),                                                   // JSA ID To create Summary
    		    DOCID: null,                                                     // Document Id                                  // Connection 
    		    TABNM: constant.JSAPortalConstant.TabName,                       // Tab name 
    		    DESCR: constant.JSAPortalConstant.CreateUpdateJSADetails,        // Description 
                TABAR: constant.JSAPortalConstant.TabNameArabic,                 // Tab name Arabic
    		    DESAR: constant.JSAPortalConstant.CreateUpdateJSADetailsArabic,  // Description Arabic
    		    SUBDT: oJSADetails.SUBDT,                                        // Submitted Date 
    		    SUBTM: oJSADetails.SUBTM                                         // Submitted Time
    	    };

            //Summary Payload update
        	var oUSummary = {
    		    JSAID: OJSAID.toString(),                                                   // JSA ID To create Summary
    		    DOCID: null,                                                     // Document Id                                                // Connection 
    		    TABNM: constant.JSAPortalConstant.TabName,                       // Tab name 
    		    DESCR: constant.JSAPortalConstant.CreateUpdateJSADetailsU,       // Description 
                TABAR: constant.JSAPortalConstant.TabNameArabic,                 // Tab name Arabic
    		    DESAR: constant.JSAPortalConstant.CreateUpdateJSADetailsUArabic, // Description Arabic
    		    SUBDT: oJSADetails.SUBDT,                                        // Submitted Date 
    		    SUBTM: oJSADetails.SUBTM                                         // Submitted Time
        	};

            if(oJSADetails.ISAVE === 0){
    		    if(oJSADetails.JSAID === 0 || (oJSADetails.JSAID !== 0 && count === 1)){
    		        await createSummary(oSummary,tx);        // Create Summary Log
    		    }
                else{
    		        await createSummary(oUSummary,tx);       // Update Summary Log
    		    }
    		}

            // success msg 
            if(oJSADetails.ISAVE === 0){
                if(oJSADetails.JSAID === 0 || (oJSADetails.JSAID !== 0 && count === 1)){
                    returnObj = {
                        "Success":  "JSA submitted successfully" +
                                    "\n" + "JSA No : " + JSANO,
                        "OJSAID":   parseInt(OJSAID,10)
                };
                } else {
                    returnObj = {
                        "Success":  "JSA updated successfully" +
                                    "\n" + "JSA No : " + JSANO,
                        "OJSAID":   parseInt(OJSAID,10)
                    };
                }
            } else {
                returnObj = {
                    "Success":  "JSA saved successfully" +
                                "\n" + "Draft No : " + ODRFNO,
                    "OJSAID":   parseInt(OJSAID,10)
                };
            }

            return JSON.stringify(returnObj);
 
            
        }
        catch(error){
                tx = cds.transaction(req); // conn.connection
                let obj = {
                    "ApplicationName": "JSA portal",
                    "ServiceName": "CreateUpdateJSADetails",
                    "Payload": oInput,
                    "ErrorText": error.toString()
                };
                await dbErrorLog(obj, tx);

            if (tx) {    
                await tx.rollback();
            }
            return req.error({
                //code: 500,
                message:error.toString()
            });
        }
    })

    // UpdateJSAAppoved
    this.on("md48xgjtdgzzrwrx", async(req) =>{
        try{
            // variable declaration    
            var oInput, returnobj, AccessResponse;
            tx = cds.transaction(req); // conn.connection
            payload = req.data;
            oInput = JSON.parse(payload.D4OXYPALUYAIDNSO);

            // Procedure for Updating records in JSA Details table
            result = await tx.run(`CALL prUpdateJSAStatus(?,?,?,?,?,?,?)`,[
                oInput.JSAID,              //  JSAID (unique id)
        	    144,                       //  Status
        	    (oInput.SUBDT !== undefined && oInput.SUBDT !== null && oInput.SUBDT !== '') ? oInput.SUBDT : null,//  Browser Date
        	    oInput.SUBTM,              //  Browser Time
                '',                        //  Reject Notes
        	    1,                         //  Flag
        	    oInput.TMFLG               //  Team Flag
            ]);

            // Audit log
            await createAuditLog('UpdateJSAAppoved',oInput.JSAID,'ARBDR/RSM/Library/createUpdateJSAPortal','JSA Portal',oInput,tx);

            //Summary Payload
        	oSummary = {
                JSAID: oInput.JSAID,                                        // JSAID To create Summary
                DOCID: null,                                                // Document Id
                TABNM: constant.JSAPortalConstant.TabName,                  // Tab name
                DESCR: constant.JSAPortalConstant.UpdateJSAAppoved,         // Description 
                TABAR: constant.JSAPortalConstant.TabNameArabic,            // Tab name Arabic  
                DESAR: constant.JSAPortalConstant.UpdateJSAAppovedArabic,   // Description Arabic
                SUBDT: oInput.SUBDT,                                        // Submitted Date 
                SUBTM: oInput.SUBTM                                         // Submitted Time
        	};

            await createSummary(oSummary,tx);

            // success msg 
            returnobj = {
    	        "Success": "JSA Approved successfully."
    		};
    		
            return JSON.stringify(returnObj);
        }
        catch(error){
            tx = cds.transaction(req); // conn.connection
                let obj = {
                    "ApplicationName": "JSA portal",
                    "ServiceName": "UpdateJSAAppoved",
                    "Payload": oInput,
                    "ErrorText": error.toString()
                };
                await dbErrorLog(obj, tx);

            if (tx) {    
                await tx.rollback();
            }
            return req.error({
                //code: 500,
                message:error.toString()
            });
        }
    })

    // Reject
    this.on("ern5ontjj8fre32c", async(req) =>{
        try{
            // variable declaration    
            var oInput, returnobj, AccessResponse;
            tx = cds.transaction(req); // conn.connection
            payload = req.data;
            oInput = JSON.parse(payload.D4OXYPALUYAIDNSO);

            // Procedure for Updating records in JSA Details table
            result = await tx.run(`CALL prUpdateJSAStatus(?,?,?,?,?,?,?)`,[
                oInput.JSAID,              //  JSAID (unique id)
        	    143,                       //  Status
        	    (oInput.SUBDT !== undefined && oInput.SUBDT !== null && oInput.SUBDT !== '') ? oInput.SUBDT : null,//  Browser Date
        	    oInput.SUBTM,              //  Browser Time
                oInput.RJNOT,                        //  Reject Notes
        	    2,                         //  Flag
        	    oInput.TMFLG               //  Team Flag
            ]);

            // Procedure for Updating Rejected Notes in JSA Details table 
            result = await tx.run(`CALL prUpdateRejectedNotes(?,?`,[
                oInput.JSAID,              //  JSAID (unique id)
                oInput.RJNOT                        //  Reject Notes
            ]);

            // Audit log
            await createAuditLog('UpdateJSAReject',oInput.JSAID,'ARBDR/RSM/Library/createUpdateJSAPortal','JSA Portal',oInput,tx); 

            //Summary Payload
        	    oSummary = {
                    JSAID: oInput.JSAID,                                        // HarID To create Summary
                    DOCID: null,                                                // Document Id
                    NOTES: oInput.RJNOT,                                        // Rejection Notes
                    TABNM: constant.JSAPortalConstant.TabName,                  // Tab name 
                    DESCR: constant.JSAPortalConstant.UpdateJSAReject,          // Description 
                    TABAR: constant.JSAPortalConstant.TabNameArabic,            // Tab name Arabic  
                    DESAR: constant.JSAPortalConstant.UpdateJSARejectArabic,    // Description Arabic
                    SUBDT: oInput.SUBDT,                                        // Submitted Date 
                    SUBTM: oInput.SUBTM                                         // Submitted Time
        	    };
        	    await createSummary(oSummary, tx);                              // Create Summary Log

                // success msg 
            returnobj = {
                "Success": "JSA Rejected successfully."
    	    };

            return JSON.stringify(returnobj);
        }
        catch(error){
            tx = cds.transaction(req); // conn.connection
                let obj = {
                    "ApplicationName": "JSA portal",
                    "ServiceName": "UpdateJSAReject",
                    "Payload": oInput,
                    "ErrorText": error.toString()
                };
                await dbErrorLog(obj, tx);

            if (tx) {    
                await tx.rollback();
            }
            return req.error({
                //code: 500,
                message:error.toString()
            });
        }
    })

    // Review Complete
    this.on("pg9m3wjqpnstoaf7", async(req) =>{
        try{
            // variable declaration    
            var oInput, returnobj, AccessResponse;
            tx = cds.transaction(req); // conn.connection
            payload = req.data;
            oInput = JSON.parse(payload.D4OXYPALUYAIDNSO);

            // Procedure for Updating records in JSA Details table
            result = await tx.run(`CALL prUpdateJSACompleteReview(?,?,?,?,?)`,[
                oInput.JSAID,                 //  JSAID (unique id)
                oInput.ISCOM,                 //  IS Review Complete 
                (oInput.SUBDT !== undefined && oInput.SUBDT !== null && oInput.SUBDT !== '')? oInput.SUBDT : null,             //  Browser Date
                oInput.SUBTM,                 //  Browser Time
                oInput.TMFLG                  //  Team Flag
            ]);

            // Audit log
            await createAuditLog('reviewComplete',oInput.JSAID,'ARBDR/RSM/Library/createUpdateJSAPortal','JSA Portal',oInput,tx); 

            //Summary Payload
        	oSummary = {
            	JSAID: oInput.JSAID,                                        // JSAID To create Summary
            	DOCID: null,                                                // Document Id
            	TABNM: constant.JSAPortalConstant.TabName,                  // Tab name 
            	DESCR: constant.JSAPortalConstant.reviewComplete,           // Description
            	TABAR: constant.JSAPortalConstant.TabNameArabic,            // Tab name Arabic  
            	DESAR: constant.JSAPortalConstant.reviewCompleteArabic,     // Description Arabic
            	SUBDT: oInput.SUBDT,                                        // Submitted Date 
            	SUBTM: oInput.SUBTM                                         // Submitted Time
        	};
        	await createSummary(oSummary, tx);                              // Create Summary Log

            // success msg 
            returnobj = {
                "Success": "Review completed"
    	    };
            return JSON.stringify(returnobj);
        }
        catch(error){
            tx = cds.transaction(req); // conn.connection
                let obj = {
                    "ApplicationName": "JSA portal",
                    "ServiceName": "reviewComplete",
                    "Payload": oInput,
                    "ErrorText": error.toString()
                };
                await dbErrorLog(obj, tx);

            if (tx) {    
                await tx.rollback();
            }
            return req.error({
                //code: 500,
                message:error.toString()
            });
        }
    })

    // Send Back
    this.on("a8011jhx7exl07ax", async(req) =>{
        try{
            // variable declaration    
            var oInput, returnobj, AccessResponse;
            tx = cds.transaction(req); // conn.connection
            payload = req.data;
            oInput = JSON.parse(payload.D4OXYPALUYAIDNSO);

            // Procedure for Updating records in JSA Details table
            result = await tx.run(`CALL prUpdateJSASendBack(?,?,?)`,[
                oInput.JSAID,        //  JSAID (unique id)
                oInput.SENTO,        //  Send To
                oInput.SENOT         //  Send To
            ]);

            // Audit log
            await createAuditLog('SendBack',oInput.JSAID,'ARBDR/RSM/Library/createUpdateJSAPortal','JSA Portal',oInput,tx);

            //Summary Payload
        	oSummary = {
                JSAID: oInput.JSAID,                                    // JSAID To create Summary
                DOCID: null,                                            // Document Id
                TABNM: constant.JSAPortalConstant.TabName,              // Tab name 
                DESCR: constant.JSAPortalConstant.SendBackJSA,          // Description
                TABAR: constant.JSAPortalConstant.TabNameArabic,        // Tab name Arabic  
                DESAR: constant.JSAPortalConstant.SendBackJSAArabic,    // Description Arabic
                SUBDT: oInput.SUBDT,                                    //Submitted Date 
                SUBTM: oInput.SUBTM,                                    //Submitted Time
                NOTES: oInput.SENOT                                     //Send Back Notes         
        	};    
            await createSummary(oSummary, tx); // Create Summary Log

            // Success msg 
            returnobj = {
              	"Success": "JSA send back success"
    	    };

            return JSON.stringify(returnobj);

        }
        catch(error){
            tx = cds.transaction(req); // conn.connection
                let obj = {
                    "ApplicationName": "JSA portal",
                    "ServiceName": "SendBack",
                    "Payload": oInput,
                    "ErrorText": error.toString()
                };
                await dbErrorLog(obj, tx);

            if (tx) {    
                await tx.rollback();
            }
            return req.error({
                //code: 500,
                message:error.toString()
            });
        }
    })

});