    <script>
        // Initialize bookings array
        let bookings = JSON.parse(window.localStorage?.getItem('carBookings') || '[]') || [];
        let bookingCounter = bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) + 1 : 1;

        // Load existing bookings on page load
        document.addEventListener('DOMContentLoaded', function()
         {
            loadBookings();
            updateSummaryCards();
            
            // Set today's date as default
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('bookingDate').value = today;
            
            // Set current time as default
            const now = new Date();
            const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                              now.getMinutes().toString().padStart(2, '0');
            document.getElementById('bookingTime').value = currentTime;
        });

        // Form submission handler
        document.getElementById('bookingForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                id: bookingCounter++,
                vehicleName: document.getElementById('vehicleName').value,
                vehicleNumber: document.getElementById('vehicleNumber').value.toUpperCase(),
                customerName: document.getElementById('customerName').value,
                contactNumber: document.getElementById('contactNumber').value,
                bookingDate: document.getElementById('bookingDate').value,
                bookingTime: document.getElementById('bookingTime').value,
                hoursBooked: parseInt(document.getElementById('hoursBooked').value),
                totalPrice: parseFloat(document.getElementById('totalPrice').value)
            };

            // Validate form data
            if (validateBooking(formData)) {
                // Check for duplicate vehicle booking on same date
                const duplicateCheck = bookings.find(booking => 
                    booking.vehicleNumber === formData.vehicleNumber && 
                    booking.bookingDate === formData.bookingDate
                );
                
                if (duplicateCheck) {
                    showNotification('Vehicle already booked for this date!', 'error');
                    return;
                }

                // Add booking
                bookings.push(formData);
                saveBookings();
                loadBookings();
                updateSummaryCards();
                
                // Reset form
                this.reset();
                document.getElementById('bookingDate').value = new Date().toISOString().split('T')[0];
                const now = new Date();
                const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                                  now.getMinutes().toString().padStart(2, '0');
                document.getElementById('bookingTime').value = currentTime;
                
                showNotification('Booking added successfully!');
            }
        });

        // Validate booking data
        function validateBooking(data) {
            if (!data.vehicleName || !data.vehicleNumber || !data.customerName || 
                !data.contactNumber || !data.bookingDate || !data.bookingTime || 
                !data.hoursBooked || !data.totalPrice) {
                showNotification('Please fill all required fields!', 'error');
                return false;
            }

            // Validate contact number (10 digits)
            if (!/^[0-9]{10}$/.test(data.contactNumber)) {
                showNotification('Please enter a valid 10-digit contact number!', 'error');
                return false;
            }

            // Validate vehicle number format
            if (!/^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$/.test(data.vehicleNumber)) {
                showNotification('Please enter a valid vehicle number (e.g., OD02AB1234)!', 'error');
                return false;
            }

            return true;
        }

        // Load bookings into table
        function loadBookings() {
            const tbody = document.getElementById('bookingTableBody');
            tbody.innerHTML = '';

            bookings.forEach((booking, index) => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${booking.vehicleName}</td>