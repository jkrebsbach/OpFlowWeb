/**
 * /new-surgery.html page.
 */
define(['jquery', 'opflow/model/new-surgery', 'handlebars', 'text!opflow/view/new-surgery/app-content-header.html'], function($, cards, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        //these are stored values for REX
        var providerId = 1;
        var locationId = 1;
        var specialtyId;
        var bundleId;
        //Disable surgeonName until Speciality has been chosen
        $('#surgeonName').attr('disabled', 'disabled');
        $('#Bundle').attr('disabled', 'disabled');

        //Disable Default Card/Flow/Room until bundle is called
        $('#defaultCard').attr('disabled', 'disabled');
        $('#defaultFlow').attr('disabled', 'disabled');
        $('#defaultRoom').attr('disabled', 'disabled');

        //Load list of specialtys on initialization
        initAPIcall(providerId, locationId);

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        //Enable surgeonName once Speciality has loaded and call the API
        $('#Specialty').change(function() {

            //Enable DropDowns
            $('#surgeonName').removeAttr('disabled');
            $('#Bundle').removeAttr('disabled');
            
            specialtyId = $('#Specialty').val();
            APIcall('loadBundle', specialtyId, providerId, locationId);
            APIcall('loadSurgeon', specialtyId, providerId, locationId);
            

        });

        //Enable surgeonName once Speciality has loaded and call the API
        $('#Bundle').change(function() {

            //Enable Default Card/Flow/Room
            $('#defaultCard').removeAttr('disabled');
            $('#defaultFlow').removeAttr('disabled');
            $('#defaultRoom').removeAttr('disabled');
            
            bundleId = $('#Bundle').val();
            CardFlowRoomAPIcall(bundleId);
            
        });

        //If you leave the CPT Code(s) section OR press enter inside of it, call API
        $('#CPTCodes').focusout(function(){
            APIcall('loadDefaultCardFlowRoomFromCPT', specialtyId, providerId, locationId);
        });

        $('#CPTCodes').on("keypress", function(e) {
            if (e.keyCode == 13) {
                APIcall('loadDefaultCardFlowRoomFromCPT', specialtyId, providerId, locationId);
            }
        });

        //Template
        $('#savedone-button').click(function() {
            //getPatientID(getCaseID(publishSurgeryToDatabase()));  
            //window.history.back(); 
            //This will iterate through the 3 API calls syncrounously and end with a back button return.  
            getPatientIDWithBackButton();     
        });
        $('#savenew-button').click(function() {
            getPatientIDNoBackButton();
            //location.reload(true);
        });
        $('#discard-button').click(function() {
            window.history.back();
        });

    }

    function initAPIcall(providerId, locationId){
        var url = `/api/Specialty?providerId=${providerId}&locationId=${locationId}`;
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateSpecialtyDropDown(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }


    function CardFlowRoomAPIcall(bundleId){
        //COME BACK TO THIS
        var url = `/api/card/bundledefault?bundleId=1`; //THIS API SEEMS STRANGE, BUT WE'RE GOOD FOR NOW
        //var url = `/api/card/bundledefault?bundleId=${bundleId}`; 
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                //PopulateDefaultCardFlowRoom(data);
                //console.log(data["CardID"]);
                $('#defaultCard').val(data[$('#Bundle').val()].CardID);
                $('#defaultFlow').val(data[$('#Bundle').val()].TemplateFlowID);
                $('#defaultRoom').val(data[$('#Bundle').val()].TemplateRoomID);
                console.log(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function APIcall(option, specialtyId, providerId, locationId){
        //debugger;
        var url = '';
        switch(option) {
            case 'loadBundle':
                url = `/api/Bundle?specialtyId=${specialtyId}&providerId=${providerId}&locationId=${locationId}`;
                break;
            case 'loadSurgeon':
                url = `/api/Surgeon?specialtyId=${specialtyId}&providerId=${providerId}&locationId=${locationId}`;
                break;
            case 'loadDefaultCardFlowRoomFromCPT':
                //Grab value from CPT code box for API call
                var cptCode = $('#CPTCodes').val();
                url = `/api/card/proceduredefault?providerId=${providerId}&locationId=${locationId}&cptCode=${cptCode}`;
                break;
            default:
                url = '';
                console.log("An error has occured");
                break;
        }


        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateOtherFields(data,option);
               
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
                //DisplayMessage(errMsg);
           
            }
        });
    }

    function PopulateSpecialtyDropDown(data) {
        $.each(data, function (i, item) {
            $('#Specialty').append($('<option>', { 
                value: item.SpecialtyID,
                text : item.SpecialtyDescription 
            }));
        });
    }

    function PopulateOtherFields(data, option) {
        switch(option) {
            case 'loadSurgeon':
                $('#surgeonName').empty();
                $.each(data, function (i, item) {
                    $('#surgeonName').append($('<option>', { 
                        value: item.LastName,
                        text : item.LastName
                    }));
                });
                break;
            case 'loadBundle':
                $('#Bundle').empty();
                $.each(data, function (i, item) {
                    $('#Bundle').append($('<option>', { 
                        value: item.BundleID,
                        text : item.BundleDescription
                    }));
                });
                //Grab the bundle value, and call DefaultCardFlowRoom
                this.bundleId = $('#Bundle').val();
                CardFlowRoomAPIcall(this.bundleId);
                break;

            case 'loadDefaultCardFlowRoomFromCPT':
                //Grab the Specialty ID to figure out which Array is needed (Do we need to do this?)
                $('#defaultCard').val(data[$('#Specialty').val()-1].CardID);
                $('#defaultFlow').val(data[$('#Specialty').val()-1].TemplateFlowID);
                $('#defaultRoom').val(data[$('#Specialty').val()-1].TemplateRoomID);
                console.log(data);
                break;
            default:
                break;
        }
    }

    //POST MESSAGES BELOW, MUST GO IN ORDER OF PATIENT_ID, CASE_ID, POST TO DB
    function getPatientIDNoBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/Patient',
            data: {
                initials: 'SS',
                birth_date: '1/1/1965',
                gender: 'M'
            },
            dataType: 'json'
        })

        /**
         * .success should return PatientID. We will store this to use momentarily
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         *Alerts user if patient ID can't be created
         */
            .error(function(data) {
                alert('Unable to create Patient ID');
                getCaseIDNoBackButton();
            });
    };

    function getPatientIDWithBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/Patient',
            data: {
                initials: 'SS',
                birth_date: '1/1/1965',
                gender: 'M'
            },
            dataType: 'json'
        })

        /**
         * .success should return PatientID. We will store this to use momentarily
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         *Alerts user if patient ID can't be created
         */
            .error(function(data) {
                alert('Unable to create Patient ID');
                getCaseIDWithBackButton();
            });
    };

    function getCaseIDNoBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/Case',
            data: {
                provider_id: 1,
                location_id: 1,
                patient_id: 1,
                user_id: 2,
                specialty_id: 2
            },
            dataType: 'json'
        })

        /**
         * .success should return a new case_id, we'll store this for the last POST message
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         * Alerts the user that they were unable to create case ID
         */
            .error(function(data) {
                alert('Unable to create Case ID');
                publishSurgeryToDatabaseNoBackButton();
            });
            
    };

    function getCaseIDWithBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/Case',
            data: {
                provider_id: 1,
                location_id: 1,
                patient_id: 1,
                user_id: 2,
                specialty_id: 2
            },
            dataType: 'json'
        })

        /**
         * .success should return a new case_id, we'll store this for the last POST message
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         * Alerts the user that they were unable to create case ID
         */
            .error(function(data) {
                alert('Unable to create Case ID');
                publishSurgeryToDatabaseWithBackButton();
            });
            
    };

    function publishSurgeryToDatabaseNoBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/surgery',
            data: {
                provider_id: 1,
                location_id: 1,
                patient_id: 1,
                user_id: 2,
                specialty_id: 2,
                bundle_id: 2,
                procedure_id: 1,
                case_id: 8,
                schedule_date: '1/12/2018',
                schedule_time: '09:00',
                default_card_id: 1,
                default_flow_id: 1,
                default_room_id: 1,
                cpt_codes: '13235,1234'
            },
            dataType: 'json'
        })

        /**
         * .success should enter a new surgery into the Database, success alert?
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         * Alerts the user that they were unable to add surgery
         */
            .error(function(data) {
                alert('Stay on this page');
            });

            
    };

    function publishSurgeryToDatabaseWithBackButton() { //Hardcoded as of now, will change when we get rights

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/surgery',
            data: {
                provider_id: 1,
                location_id: 1,
                patient_id: 1,
                user_id: 2,
                specialty_id: 2,
                bundle_id: 2,
                procedure_id: 1,
                case_id: 8,
                schedule_date: '1/12/2018',
                schedule_time: '09:00',
                default_card_id: 1,
                default_flow_id: 1,
                default_room_id: 1,
                cpt_codes: '13235,1234'
            },
            dataType: 'json'
        })

        /**
         * .success should enter a new surgery into the Database, success alert?
         */
            .success(function(data) {
                // Save the access token in local storage
                console.log(data);
            })

        /**
         * Alerts the user that they were unable to add surgery
         */
            .error(function(data) {
                alert('Going Back');
            });

            
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});