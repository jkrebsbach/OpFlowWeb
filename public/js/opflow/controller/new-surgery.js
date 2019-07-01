/**
 * /new-surgery.html page.
 */
define(['jquery',
    'opflow/model/surgery',
    'opflow/model/room',
    'opflow/model/cards',
    'opflow/model/specialty',
    'moment',
    'datepicker',
    'handlebars',
    'text!opflow/view/new-surgery/app-content-header.html'],
    function ($, surgery, room, card, specialty, moment, datepicker, hbr, template) {

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            // Disable surgeonName until Speciality has been chosen
            $('#surgeonName').attr('disabled', 'disabled');
            $('#Bundle').attr('disabled', 'disabled');

            // Disable Default Card/Flow/Room until bundle is called
            $('#Card').attr('disabled', 'disabled');
            $('#defaultFlow').attr('disabled', 'disabled');
            $('#defaultRoom').attr('disabled', 'disabled');

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            // Load list of specialties on initialization
            initAPIcall();

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeader);

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Specialty').change(function () {
                specialtyChanged();
            });

            $('#surgeonName').change(function () {
                var bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);
            });

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Bundle').change(function () {

                var bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);

            });

            // Three Buttons on the bottom of the New Surgery Page
            $('#savedone-button').click(function () {
                saveSurgery(function (data) {
                    var surgeryId = data;
                    window.location.href = "/surgery.html?surgeryId=" + surgeryId; //Go to new surgery page for done button
                    
                });
            });
            $('#savenew-button').click(function () {
                saveSurgery(function (data) {
                    window.location.reload(true);
                });

            });
            $('#discard-button').click(function () {
                window.history.back();
            });

        };

        function initAPIcall() {
            surgery.getNewSurgerySetup(function (data) {
                PopulateSpecialtyDropDown(data.Specialties);
                PopulateLateralityDropDown(data.Lateralities);
                PopulateRoomDropDown(data.Rooms);
            });
        }

        function specialtyChanged() {
            //Enable DropDowns
            $('#surgeonName').removeAttr('disabled');
            $('#Bundle').removeAttr('disabled');
            $('#Card').removeAttr('disabled');

            var specialtyId = $('#Specialty').val();


            specialty.getSurgeonBySpecialty(specialtyId, function (surgeons) {
                PopulateSurgeonDropDown(surgeons);

                specialty.loadBundle(specialtyId, function (bundles) {
                    PopulateBundleDropDown(bundles);
                    }
                );
            });
        }

        function CardFlowRoomAPIcall(bundleId, userId) {
            if (bundleId == null) {
                $('#Card').val('');
                $('#defaultFlow').val('');
                $('#defaultRoom').val('');

                return;
            }

            card.getBundleDefault(bundleId, userId,
                function (data) {
                    $('#defaultFlow').val(data.FlowDescription);
                    $('#defaultRoom').val(data.RoomDescription);

                    $('#Card').empty();
                    $.each(data.Cards, function (i, item) {
                        $('#Card').append($('<option>', {
                            value: item.CardID,
                            text: item.CardDescription
                        }));
                    });

                    $('#Card').val(data.CardID);
                });
        }

        function PopulateSpecialtyDropDown(data) {
            $.each(data, function (i, item) {
                $('#Specialty').append($('<option>', {
                    value: item.SpecialtyID,
                    text: item.SpecialtyDescription
                }));
            });
            if (OpFlow.AuthorizedUser.SpecialtyID != null) {
                $('#Specialty').val(OpFlow.AuthorizedUser.SpecialtyID);
                specialtyChanged();
            }
        }

        function PopulateSurgeonDropDown(data) {
            $('#surgeonName').empty();
            $.each(data, function (i, item) {
                $('#surgeonName').append($('<option>', {
                    value: item.UserID,
                    text: item.LastName + ', ' + item.FirstName
                }));
            });
            if (OpFlow.AuthorizedUser.RoleID == 1)
                $('#surgeonName').val(OpFlow.AuthorizedUser.UserID);
        }

        function PopulateBundleDropDown(data) {
            $('#Bundle').empty();
            $('#Bundle').append($('<option value="-1">System Cards</option>'));
            $.each(data, function (i, item) {
                $('#Bundle').append($('<option>', {
                    value: item.BundleID,
                    text: item.BundleDescription
                }));
            });
            //Grab the bundle value, and call DefaultCardFlowRoom
            var bundleId = $('#Bundle').val();
            var userId = $('#surgeonName').val();
            CardFlowRoomAPIcall(bundleId, userId);
        }

        function PopulateRoomDropDown(data) {
            $.each(data, function (i, item) {
                $('#roomList').append($('<option>', {
                    value: item.RoomID,
                    text: item.RoomDescription
                }));
            });
        }

        function PopulateLateralityDropDown(data) {
            $.each(data, function (i, item) {
                $('#Laterality').append($('<option>', {
                    value: item.LateralityID,
                    text: item.LateralityDescription
                }));
            });
        }

        function saveSurgery(successCallback) {
            var surgeryDate = $('#dateofsurgery').val();
            var patientId = $('#patientID').val();
            if (surgeryDate == '') {
                alert('Surgery date is required');
                return;
            }
            if (patientId == '') {
                alert('Patient ID is required');
                return;
            }
            
            surgeryDate = surgeryDate + ' ' + $('#surgery-hour').val() + ':' + $('#surgery-minute').val() + ':00.000Z';

            surgery.newSurgery(
                $('#caseNbr').val(),                        //caseNbr (string)
                $('#patientID').val(),                      //ptAcctNbr (string)
                $('#dateOfBirth').val() + ' 00:00:00.000Z', //ptDOB (dateTime) "03/12/2018 22:14:34.303Z"
                $('#gender').val(),                         //ptGender (string)
                $('#fname').val(),                          //ptFirstName (string)
                $('#lname').val(),                          //ptLastName (string)
                $('#minit').val(),                          //PtMiddleInitial (string)
                $('#bmi').val(),                            //PtBMI (int)
                $('#Specialty').val(),                      //specialtyID (int)
                $('#surgeonName').val(),                    //surgeonUserID (string)
                $('#roomList').val(),                       //roomID (int)
                $('#Bundle').val(),                         //BundleID (int)
                $('#Card').val(),                         //BundleID (int)
                $('#Laterality').val(),                         //BundleID (int)
                surgeryDate, //scheduleDate (dateTime) "03/05/2018 22:14:34.303Z"
                function (data) {       //Success callback
                    successCallback(data);
                },
                function(data) {
                    alert(data); // Error callback
                });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });