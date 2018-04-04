/**
 * /new-surgery.html page.
 */
define(['jquery',
        'opflow/model/new-surgery',
        'opflow/model/surgery',
        'opflow/model/room',
        'opflow/model/cards',
        'moment',
        'datepicker',
        'handlebars',
        'text!opflow/view/new-surgery/app-content-header.html'],
    function ($, newSurgery, surgery, room, card, moment, datepicker, hbr, template) {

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

        $('.datepicker').datetimepicker({
            format: 'MM/DD/YYYY'
        });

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

        //Three Buttons on the bottom of the New Surgery Page
        $('#savedone-button').click(function() {
            saveDoneButtonClicked();   
        });
        $('#savenew-button').click(function() {
            saveButtonClicked();
            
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

        room.get(function(data) {
            PopulateRoomDropDown(data);
        });
    }


        function CardFlowRoomAPIcall(bundleId) {

            card.getBundleDefault(bundleId,
                function(data) {
                    $('#defaultCard').val(data.CardDescription);
                    $('#defaultFlow').val(data.FlowDescription);
                    $('#defaultRoom').val(data.RoomDescription);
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
            console.log(data);
                $('#surgeonName').empty();
                $.each(data, function (i, item) {
                    $('#surgeonName').append($('<option>', { 
                        value: item.UserID,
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
                $('#defaultCard').val(data.CardDescription);
                $('#defaultFlow').val(data.FlowDescription);
                $('#defaultRoom').val(data.RoomDescription);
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

        surgery.newSurgery(
            $('#EHRCase').val(),                        //caseNbr (string)
            $('#patientID').val(),                      //ptAcctNbr (string)
            $('#dateOfBirth').val() + 'T00:00:00.000Z', //ptDOB (dateTime) "2018-03-13T22:14:34.303Z"
            $('#initials').val(),                       //PtInitials (string)
            $('#gender').val(),                         //ptGender (string)
            $('#fname').val(),                          //ptFirstName (string)
            $('#lname').val(),                          //ptLastName (string)
            $('#bmi').val(),                            //PtBMI (int)
            $('#Specialty').val(),                      //specialtyID (int)
            $('#surgeonName').val(),                    //surgeonUserID (string)
            $('#roomList').val(),                       //roomID (int)
            $('#Bundle').val(),                         //BundleID (int)
            $('#CPTCodes').val(),                       //CptCode (string)
            $('#dateofsurgery').val() + 'T' + $('#timeofsurgery').val() + ':00.000Z', //scheduleDate (dateTime) "2018-03-13T22:14:34.303Z"
            function (data) {       //Success callback
                var surgeryId = data;
                window.location.href = "/surgery.html?surgeryId=" + surgeryId; //Go to new surgery page for done button
            });
    }

    function saveNewButtonClicked() { 

        surgery.newSurgery(
            $('#EHRCase').val(),                        //caseNbr (string)
            $('#patientID').val(),                      //ptAcctNbr (string)
            $('#dateOfBirth').val() + 'T00:00:00.000Z', //ptDOB (dateTime) "2018-03-13T22:14:34.303Z"
            $('#initials').val(),                       //PtInitials (string)
            $('#gender').val(),                         //ptGender (string)
            $('#fname').val(),                          //ptFirstName (string)
            $('#lname').val(),                          //ptLastName (string)
            $('#bmi').val(),                            //PtBMI (int)
            $('#Specialty').val(),                      //specialtyID (int)
            $('#surgeonName').val(),                    //surgeonUserID (string)
            $('#roomList').val(),                       //roomID (int)
            $('#Bundle').val(),                         //BundleID (int)
            $('#CPTCodes').val(),                       //CptCode (string)
            $('#dateofsurgery').val() + 'T' + $('#timeofsurgery').val() + ':00.000Z', //scheduleDate (dateTime) "2018-03-13T22:14:34.303Z"
            function () {       //Success callback
                location.reload(true);
            });
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});