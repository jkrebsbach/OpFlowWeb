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
        getRoomList();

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
            saveDoneButtonClicked();   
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

    function getRoomList(){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/Room`;
        var result;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateRoomDropDown(data);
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
        var url = `/api/card/bundledefault?bundleId=${bundleId}`;
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                console.log(data);
                $('#defaultCard').val(data.CardDescription);
                $('#defaultFlow').val(data.FlowDescription);
                $('#defaultRoom').val(data.RoomDescription);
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
                alert(this.bundleId);
                CardFlowRoomAPIcall(this.bundleId);
                break;

            case 'loadDefaultCardFlowRoomFromCPT':
                //Grab the Specialty ID to figure out which Array is needed (Do we need to do this?)
                $('#defaultCard').val(data.CardID);
                $('#defaultFlow').val(data.TemplateFlowID);
                $('#defaultRoom').val(data.TemplateRoomID);
                console.log(data);
                break;
            default:
                break;
        }
    }

    function PopulateRoomDropDown(data) {
        $.each(data, function (i, item) {
            $('#roomList').append($('<option>', { 
                value: item.RoomID,
                text : item.RoomDescription 
            }));
        });
    }

    //POST MESSAGES BELOW, MUST GO IN ORDER OF PATIENT_ID, CASE_ID, POST TO DB
    function saveDoneButtonClicked() { 
 
        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/api/Surgery',
            data: {
                CaseNbr: "1",
                PtAcctNbr: "123",
                PtDOB: "2018-03-13T22:14:34.303Z",
                PtInitials: "MS",
                PtGender: "M",
                PtFirstName: "Matthew",
                PtLastName: "Schleder",
                PtBMI: 123,
                SpecialtyID: 123,
                SurgeonUserID: 123,
                RoomID: 1,
                BundleID: 1,
                CptCode: "250",
                ScheduleDate: "2018-03-13T22:14:34.303Z"
            },
            dataType: 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
        })
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});